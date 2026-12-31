// 오목 웹 진입점. Rapfi(GPL-3.0-or-later)를 한 스레드로 돌리고 결과를 JSON으로 돌려준다.
//  om_init()                               엔진과 평가표 준비
//  om_state(rule,size,moves)               금수 자리와 칸마다의 모양(열린 3, 4 …)
//  om_go(rule,size,moves,nodes,ms,depth,n) 수읽기. 상위 n개 수의 점수와 수순
//  rule: 0 자유룰, 1 일반룰(정확히 다섯), 2 렌주룰   moves: "x,y x,y …" (흑부터, -1,-1은 쉼)
#include "command/command.h"
#include "config.h"
#include "eval/scoretables.h"
#include "game/board.h"
#include "model_data.h"
#include "search/hashtable.h"
#include "search/searcher.h"
#include "search/searchthread.h"

#include <emscripten.h>
#include <memory>
#include <sstream>
#include <vector>

static std::unique_ptr<Board> board;
static std::string            out;
static int                    lastRule = -1, lastSize = -1;

static bool setup(int rule, int size, const char *moves)
{
    if (rule != lastRule || size != lastSize) {
        if (size != lastSize)
            board = std::make_unique<Board>(size, Config::GeneralCfg.defaultCandidateRange);
        Search::Engine.clear(true);
        lastRule = rule, lastSize = size;
    }
    board->newGame(Rule(rule));
    std::istringstream is(moves);
    int                x, y;
    char               c;
    while (is >> x >> c >> y) {
        if (x < 0 && y < 0) {  // "-1,-1": 한 수 쉼. 강의에서 돌 수가 맞지 않는 모양을 놓을 때 쓴다
            board->move(Rule(rule), Pos::PASS);
            continue;
        }
        if (x < 0 || y < 0 || x >= size || y >= size || board->get(Pos(x, y)) != EMPTY)
            return false;
        board->move(Rule(rule), Pos(x, y));
    }
    return true;
}

extern "C" {
EMSCRIPTEN_KEEPALIVE int om_init()
{
    std::string        cfg((const char *)CONFIG_DATA, CONFIG_SIZE);
    std::istringstream c(cfg);
    if (!Config::loadConfig(c, false))
        return 0;
    std::istringstream m(std::string((const char *)MODEL_DATA, MODEL_SIZE), std::ios::binary);
    if (!Config::loadModel(m))
        return 0;
    Search::Engine.setNumThreads(1);
    Search::Engine.clear(true);
    return 1;
}

// 칸마다 10글자: 흑 네 방향, 백 네 방향 모양(16진수) + 흑과 백의 종합 모양. 놓인 자리는 '.' 하나
EMSCRIPTEN_KEEPALIVE const char *om_state(int rule, int size, const char *moves)
{
    if (!setup(rule, size, moves))
        return "{\"error\":1}";
    std::ostringstream o;
    const char        *H = "0123456789ABCDEF";
    o << "{\"ban\":[";
    bool first = true;
    if (rule == 2)
        for (int y = 0; y < size; y++)
            for (int x = 0; x < size; x++)
                if (board->get(Pos(x, y)) == EMPTY && board->checkForbiddenPoint(Pos(x, y)))
                    o << (first ? "" : ",") << y * size + x, first = false;
    o << "],\"p\":\"";
    for (int y = 0; y < size; y++)
        for (int x = 0; x < size; x++) {
            Pos p(x, y);
            if (board->get(p) != EMPTY) {
                o << '.';
                continue;
            }
            for (Color c : {BLACK, WHITE})
                for (int d = 0; d < 4; d++)
                    o << H[board->pattern(p, c, d)];
            o << H[board->pattern4(p, BLACK)] << H[board->pattern4(p, WHITE)];
        }
    o << "\"}";
    out = o.str();
    return out.c_str();
}

EMSCRIPTEN_KEEPALIVE const char *
om_go(int rule, int size, const char *moves, double nodes, int ms, int depth, int multi, int fresh)
{
    if (!setup(rule, size, moves))
        return "{\"error\":1}";
    if (fresh)
        Search::Engine.clear(true);
    Search::SearchOptions opt;
    opt.rule                = {Rule(rule), GameRule::FREEOPEN};
    opt.disableOpeningQuery = true;
    opt.multiPV             = multi;
    opt.maxDepth            = depth;
    opt.maxNodes            = uint64_t(nodes);
    if (ms > 0)
        opt.setTimeControl(ms, 0);
    Search::Engine.startThinking(*board, opt);
    Search::Engine.waitForIdle();

    std::ostringstream o;
    auto              &rm   = Search::Engine.main()->rootMoves;
    Pos                best = Search::Engine.ctx.bestMove;
    auto               at   = [&](Pos p) { return p.y() * size + p.x(); };
    o << "{\"best\":" << at(best) << ",\"nodes\":" << Search::Engine.nodesSearched() << ",\"top\":[";
    int k = 0;
    for (auto &m : rm) {
        Value v = m.value != VALUE_NONE && m.value != -VALUE_INFINITE ? m.value : m.previousValue;
        if (k >= multi || v == VALUE_NONE || v == -VALUE_INFINITE)
            break;
        o << (k++ ? "," : "") << "{\"m\":" << at(m.pv[0]) << ",\"w\":" << Evaluation::valueToWinRate(v);
        if (v >= VALUE_MATE_IN_MAX_PLY)
            o << ",\"mate\":" << VALUE_MATE - v;
        else if (v <= VALUE_MATED_IN_MAX_PLY)
            o << ",\"mate\":" << -(VALUE_MATE + v);
        o << ",\"pv\":[";
        bool f = true;
        for (Pos p : m.pv) {
            if (p == Pos::PASS || p == Pos::NONE)
                break;
            o << (f ? "" : ",") << at(p), f = false;
        }
        o << "]}";
    }
    o << "]}";
    out = o.str();
    return out.c_str();
}
}

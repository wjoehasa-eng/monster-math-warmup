#!/usr/bin/env python3
"""정답 직후 연속 탭 방어 검증

확인하는 것
  · 정답을 누르고 100ms 안에 한 번 더 눌러도 오답으로 세지 않는가 (연속 15문제)
  · 키보드 '1'을 누른 뒤 정답을 맞혀도 800ms 뒤 남은 타이머가 오답을 만들지 않는가
  · 정말 틀린 답은 오답으로 세는가 (잠금이 정상 동작을 막지 않는가)
  · 콘솔 오류 0
"""
import functools, http.server, os, socketserver, threading

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8163
BASE = f"http://127.0.0.1:{PORT}/"
fails = []


def check(c, m):
    print(("  ok   " if c else "  FAIL ") + m)
    if not c:
        fails.append(m)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def st(pg):
    return pg.evaluate("() => window.MMW.state()")


def tap(pg, n):
    # 패드가 잠겨 있으면(pointer-events:none) 좌표 클릭은 그냥 지나간다 — 실제 아이 손가락과 같은 경로
    box = pg.evaluate("(n) => { const b = document.querySelector('#pad .ans[data-n=\"' + n + '\"]'); if (!b) return null; const r = b.getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2}; }", n)
    pg.mouse.click(box["x"], box["y"])


def main():
    httpd = serve()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR", service_workers="block")
            pg = ctx.new_page()
            errs = []
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(BASE, wait_until="networkidle")
            pg.wait_for_timeout(500)
            pg.click("#startBtn")
            pg.wait_for_timeout(600)
            check(st(pg)["started"], "게임 시작")

            # 1) 정답 직후 100ms 안 연속 탭
            tried = 0
            for i in range(15):
                s = st(pg)
                if not s["started"] or s["busy"]:
                    pg.wait_for_timeout(500)
                    s = st(pg)
                ans = s["question"]["answer"]
                before_combo = s["combo"]
                tap(pg, ans)
                pg.wait_for_timeout(100)          # 100ms 안에 한 번 더
                tap(pg, ans)
                tried += 1
                pg.wait_for_timeout(500)          # 잠금(400ms)이 풀릴 때까지
                after = st(pg)
                if after["wrong"] != 0 or after["combo"] != before_combo + 1:
                    check(False, f"{i+1}번째: 연속 탭이 오답으로 처리됨 (오답 {after['wrong']}, 콤보 {before_combo}→{after['combo']})")
                    break
                if after["kills"] > 0:            # 괴물을 잡으면 1초 대기 — 잠시 쉰다
                    pg.wait_for_timeout(1200)
            s = st(pg)
            check(tried == 15 and s["wrong"] == 0, f"연속 탭 15회 모두 오답 없음 (오답 {s['wrong']}, 콤보 {s['combo']})")
            check(s["combo"] >= 3, f"콤보가 정상으로 쌓임 ({s['combo']})")

            # 2) 키보드 '1' 대기 타이머가 다음 문제로 새지 않는가
            for _ in range(4):
                s = st(pg)
                if s["busy"]:
                    pg.wait_for_timeout(600)
                    s = st(pg)
                pg.keyboard.press("1")
                pg.wait_for_timeout(60)
                s = st(pg)
                tap(pg, s["question"]["answer"])
                pg.wait_for_timeout(900)          # 800ms 타이머가 지나갈 시간
                s2 = st(pg)
                if s2["wrong"] != 0:
                    break
                if s2["kills"] > 0:
                    pg.wait_for_timeout(1200)
            check(st(pg)["wrong"] == 0, f"키보드 '1' 남은 타이머가 오답을 만들지 않음 (오답 {st(pg)['wrong']})")

            # 3) 진짜 오답은 세는가
            s = st(pg)
            if s["busy"]:
                pg.wait_for_timeout(600)
                s = st(pg)
            wrong_n = s["question"]["answer"]
            wrong_n = 2 if wrong_n != 2 else 3
            before = st(pg)["wrong"]
            tap(pg, wrong_n)
            pg.wait_for_timeout(400)
            check(st(pg)["wrong"] == before + 1, f"진짜 오답은 1 증가 ({before} → {st(pg)['wrong']})")

            check(not errs, f"콘솔 오류 0 {errs}")
            b.close()
    finally:
        httpd.shutdown()

    print()
    print("실패:", fails if fails else "없음")
    return 1 if fails else 0


if __name__ == "__main__":
    raise SystemExit(main())

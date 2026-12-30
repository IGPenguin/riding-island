#!/usr/bin/env python3
"""Serves the game while working on it:  python3 tools/serve.py [port]
Nothing is cached, so a reload always shows the newest files, and a phone in the same Wi-Fi can open it too."""
import functools, http.server, os, socket, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8124
class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
class Server(http.server.ThreadingHTTPServer): request_queue_size = 128  # a page asks for 250 files at once
def address():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try: s.connect(('192.0.2.1', 9)); return s.getsockname()[0]  # nothing is sent, this only asks which network is used
    except OSError: return None
    finally: s.close()
if __name__ == '__main__':
    me = address(); print(f'here:      http://localhost:{PORT}'); me and print(f'on a phone: http://{me}:{PORT}'); print('Ctrl+C stops it', flush=True)
    try: Server(('', PORT), functools.partial(Handler, directory=ROOT)).serve_forever()
    except KeyboardInterrupt: pass

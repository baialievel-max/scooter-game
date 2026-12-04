# Static file server for the game site; tells browsers not to cache, so updates show up right away.
import http.server, functools
class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()
handler = functools.partial(NoCache, directory='/home/agent/scooter3d')
http.server.ThreadingHTTPServer(('0.0.0.0', 8080), handler).serve_forever()

import http.server
class H(http.server.SimpleHTTPRequestHandler):
  def translate_path(s,p):
    p=p.split('?')[0];return '/tmp/reel/'+p[3:] if p.startswith('/f/') else '/tmp/store/'+p[3:] if p.startswith('/s/') else '/home/claude/broadside-bay'+p
  def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('127.0.0.1',8768),H).serve_forever()

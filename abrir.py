"""Abre a cópia local do Theofides. Requer apenas o Python 3.8 ou posterior."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import webbrowser

APP = Path(__file__).resolve().parent / "app"
PORT = 8765
URL = f"http://127.0.0.1:{PORT}/"

class StaticApp(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".webmanifest": "application/manifest+json",
        ".webp": "image/webp",
    }

def main():
    if not (APP / "index.html").is_file():
        sys.exit("Extraia o pacote completo e mantenha abrir.py ao lado da pasta app.")
    try:
        server = ThreadingHTTPServer(("127.0.0.1", PORT), partial(StaticApp, directory=str(APP)))
    except OSError:
        sys.exit(f"A porta {PORT} está ocupada. Se o Theofides já estiver aberto, use {URL}")
    with server:
        print(f"Theofides está em {URL}\nMantenha esta janela aberta durante o uso. Para sair, pressione Ctrl+C.", flush=True)
        if "--sem-navegador" not in sys.argv:
            webbrowser.open(URL)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == "__main__":
    main()

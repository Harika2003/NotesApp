#!/usr/bin/env python3
from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import urllib.parse
from datetime import datetime

class CORSRequestHandler(BaseHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        BaseHTTPRequestHandler.end_headers(self)
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'')
    
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        if self.path == '/api/test':
            response = {'message': 'Backend is working!'}
        elif self.path == '/api/notes':
            response = notes
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'Not Found')
            return
        
        self.wfile.write(json.dumps(response).encode())
    
    def do_POST(self):
        self.send_response(201)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length).decode('utf-8')
        data = json.loads(post_data)
        
        if self.path == '/api/notes':
            note = {
                '_id': f'note_{len(notes) + 1}',
                'title': data['title'],
                'content': data['content'],
                'summary': data['content'][:100] + '...' if len(data['content']) > 100 else data['content'],
                'createdAt': datetime.now().isoformat(),
                'versions': [],
                'isFavorite': False
            }
            notes.insert(0, note)
            self.wfile.write(json.dumps(note).encode())
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'Not Found')
    
    def do_PUT(self):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        if self.path.startswith('/api/notes/'):
            note_id = self.path.split('/')[-1]
            content_length = int(self.headers['Content-Length'])
            put_data = self.rfile.read(content_length).decode('utf-8')
            data = json.loads(put_data)
            
            for i, note in enumerate(notes):
                if note['_id'] == note_id:
                    # Store current version before updating
                    if data.get('hasChanges') and (note['title'] != data['title'] or note['content'] != data['content']):
                        if 'versions' not in note:
                            note['versions'] = []
                        note['versions'].append({
                            'title': note['title'],
                            'content': note['content'],
                            'timestamp': datetime.now().isoformat()
                        })
                    
                    # Update the note
                    note['title'] = data['title']
                    note['content'] = data['content']
                    note['summary'] = data['content'][:100] + '...' if len(data['content']) > 100 else data['content']
                    
                    self.wfile.write(json.dumps(note).encode())
                    return
            
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'Note not found')
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'Not Found')
    
    def do_PATCH(self):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        if self.path.startswith('/api/notes/'):
            if '/favorite' in self.path:
                # Handle favorite toggle
                path_parts = self.path.split('/')
                note_id = path_parts[3]
                
                for note in notes:
                    if note['_id'] == note_id:
                        note['isFavorite'] = not note.get('isFavorite', False)
                        self.wfile.write(json.dumps(note).encode())
                        return
                
                self.send_response(404)
                self.end_headers()
                self.wfile.write(json.dumps({'error': 'Note not found'}).encode())
            else:
                self.send_response(404)
                self.end_headers()
                self.wfile.write(b'Not Found')
    
    def do_DELETE(self):
        global notes
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        if self.path.startswith('/api/notes/'):
            if '/versions/' in self.path:
                # Handle version deletion
                path_parts = self.path.split('/')
                note_id = path_parts[3]
                version_index = int(path_parts[5])
                
                for note in notes:
                    if note['_id'] == note_id and 'versions' in note:
                        if 0 <= version_index < len(note['versions']):
                            note['versions'].pop(version_index)
                            self.wfile.write(json.dumps({'message': 'Version deleted successfully'}).encode())
                            return
                
                self.send_response(404)
                self.end_headers()
                self.wfile.write(json.dumps({'error': 'Version not found'}).encode())
            else:
                # Handle note deletion
                note_id = self.path.split('/')[-1]
                notes = [note for note in notes if note['_id'] != note_id]
                self.wfile.write(json.dumps({'message': 'Note deleted successfully'}).encode())
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'Not Found')

if __name__ == '__main__':
    notes = []
    server = HTTPServer(('localhost', 5000), CORSRequestHandler)
    print('Server running on port 5000')
    print('Backend ready!')
    server.serve_forever()

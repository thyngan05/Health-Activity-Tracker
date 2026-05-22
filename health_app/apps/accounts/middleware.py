import json
from django.conf import settings


class OAuth2CredentialMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path == '/o/token/' and request.method == 'POST':
            try:
                body = json.loads(request.body)
                body['client_id'] = settings.CLIENT_ID
                body['client_secret'] = settings.CLIENT_SECRET
                body['grant_type'] = 'password'
                request._body = json.dumps(body).encode('utf-8')
                print('[OAuth2Middleware] injected:', body)
            except Exception as e:
                print('[OAuth2Middleware] ERROR:', e)

        return self.get_response(request)

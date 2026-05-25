import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = 'django-insecure-change-me'

DEBUG = True

ALLOWED_HOSTS = ['192.168.100.223', '127.0.0.1']



INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # third party
    'rest_framework',
    'oauth2_provider',
    'corsheaders',
    'drf_yasg',
    'ckeditor',
    'ckeditor_uploader',
    'cloudinary',
    # local apps
    'apps.base',
    'apps.accounts',
    'apps.health_profile',
    'apps.workout',
    'apps.nutrition',
    'apps.journal',
    'apps.reminders',
    'apps.statistics',
    'apps.notifications',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'apps.accounts.middleware.OAuth2CredentialMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'health_app.urls'
import cloudinary.api
cloudinary.config(
    cloud_name='ddf2xy3td',
    api_key='496589552653677',
    api_secret='dUlfWgoEUs2NjrqC0DdFPSyWjoo')

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'health_app.wsgi.application'

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'health_tracker_db',
        'USER': 'root',
        'PASSWORD': '123456',
        'HOST': 'localhost',
        'PORT': '3306',
        'OPTIONS': {
            'charset': 'utf8mb4',
            'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
        },
    }
}
CLIENT_ID = 'YgX07FZdqX1afrF5WRva46WcYxQaVO0DNeJWpEvC'
CLIENT_SECRET ='s868EFtL9KJbzPXkWsLqiValHRPMTLVm0O0DRFbHNv8tD2FRrC0OT3ZVFijlBTsSEvea7thHlUfHj3aIusK2I9ePLBpBsfwq0QqU5RuBXAkGPMU0yQWs0de0HMs1PgxW'#access_token": "WShFAX8JzAhvkr9QWnT8FRiIGzPFip"
#"refresh_token": "BRJrlk8uYoJoOjbMWWLRYD8NnXsC4P"
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

LANGUAGE_CODE = 'vi'
TIME_ZONE = 'Asia/Ho_Chi_Minh'
USE_I18N = True
USE_TZ = True

STATIC_URL = 'static/'

EMAIL_BACKEND       = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST          = 'smtp.gmail.com'
EMAIL_PORT          = 587
EMAIL_USE_TLS       = True
EMAIL_HOST_USER     = 'Nhutoan30@gmail.com'
EMAIL_HOST_PASSWORD = 'cqza wjav yhfq qrqm'
DEFAULT_FROM_EMAIL  = 'HealthTrack <Nhutoan30@gmail.com>'
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024  # 10MB
CKEDITOR_UPLOAD_PATH = 'uploads/'
AUTH_USER_MODEL = 'accounts.User'


#app passwords = 'cqza wjav yhfq qrqm'
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'oauth2_provider.contrib.rest_framework.OAuth2Authentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_PARSER_CLASSES': [
        'rest_framework.parsers.JSONParser',
        'rest_framework.parsers.FormParser',
        'rest_framework.parsers.MultiPartParser',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 10,
}

OAUTH2_PROVIDER = {
    'OAUTH2_BACKEND_CLASS': 'oauth2_provider.oauth2_backends.JSONOAuthLibCore',
    'ACCESS_TOKEN_EXPIRE_SECONDS': 3600,
    'REFRESH_TOKEN_EXPIRE_SECONDS': 86400 * 7,
    'SCOPES': {
        'read':   'Đọc dữ liệu',
        'write':  'Ghi dữ liệu',
        'expert': 'Quyền chuyên gia',
    },
}

CORS_ALLOW_ALL_ORIGINS = True

# ── Gemini AI ─────────────────────────────────────────────────────────────────
# Lấy key miễn phí tại https://aistudio.google.com → Get API key → Create API key
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', 'AIzaSyAfGjaW8pcQ6thlT9jk1QDMLGJxwRkfUSY')

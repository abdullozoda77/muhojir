FROM node:22-slim AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund --loglevel=error
COPY frontend/ ./
RUN npm run build

FROM debian:bookworm-slim AS mobile
RUN apt-get update && apt-get install -y --no-install-recommends git curl unzip xz-utils ca-certificates \
    && rm -rf /var/lib/apt/lists/* && useradd -m builder && mkdir /mobile && chown builder /mobile
USER builder
RUN git clone --depth 1 --branch 3.50.1 https://github.com/flutter/flutter.git /home/builder/flutter
ENV PATH=/home/builder/flutter/bin:$PATH
RUN flutter --disable-analytics && flutter config --no-cli-animations --no-enable-android --no-enable-ios \
    --no-enable-linux-desktop --no-enable-macos-desktop --no-enable-windows-desktop
WORKDIR /mobile
COPY --chown=builder mobile/pubspec.yaml mobile/pubspec.lock ./
RUN flutter pub get
COPY --chown=builder mobile/ ./
RUN flutter build web --release --base-href /app/ --no-web-resources-cdn

FROM python:3.14-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN rm -rf frontend/node_modules frontend/dist mobile
COPY --from=frontend /app/frontend/dist frontend/dist
COPY --from=mobile /mobile/build/web mobile/build/web
CMD ["bash", "deploy/render/start.sh"]

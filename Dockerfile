

FROM python:3.11-slim

WORKDIR /app

COPY . .

RUN --mount=type=cache,target=/root/.cache/pip \
    pip install --default-timeout=120 --retries=10 \
    --index-url https://mirrors.aliyun.com/pypi/simple/ \
    -r backend/requirements.txt

EXPOSE 8000

CMD ["python", "-m", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]

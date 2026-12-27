
FROM python:3.11-slim

WORKDIR /app

COPY . .

RUN pip install --default-timeout=120 --retries=10 -r backend/requirements.txt

EXPOSE 8000

CMD ["python", "-m", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]

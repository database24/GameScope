
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.rag_engine import search_knowledge
from pydantic import BaseModel
import pandas as pd
import joblib
from pathlib import Path


# ==========================================
# PROJECT PATHS
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "backend" / "models" / "gamescope_rf_model.joblib"
DATA_PATH = BASE_DIR / "data" / "processed" / "gamescope_cleaned.csv"


# ==========================================
# CREATE FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="GameScope API",
    description="Video Game Market Intelligence Backend",
    version="1.0.0"
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# LOAD MODEL AND DATASET
# ==========================================

model = joblib.load(MODEL_PATH)
df = pd.read_csv(DATA_PATH)


# ==========================================
# PREDICTION INPUT
# ==========================================

class GameData(BaseModel):
    Platform: str
    Genre: str
    Year_of_Release: float
    Publisher: str
    Critic_Score: float
    User_Score: float


# ==========================================
# HOME ROUTE
# ==========================================

@app.get("/")
def home():
    return {
        "message": "Welcome to GameScope!",
        "status": "Backend is running successfully"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health_check():
    return {"status": "healthy"}


# ==========================================
# DATASET OVERVIEW API
# ==========================================

@app.get("/api/overview")
def get_overview():
    return {
        "total_games": int(len(df)),
        "total_global_sales": round(float(df["Global_Sales"].sum()), 2),
        "average_global_sales": round(float(df["Global_Sales"].mean()), 3),
        "total_genres": int(df["Genre"].nunique()),
        "total_platforms": int(df["Platform"].nunique()),
        "total_publishers": int(df["Publisher"].nunique())
    }


# ==========================================
# GENRE ANALYTICS API
# ==========================================

@app.get("/api/genres")
def get_genre_analytics():
    genre_data = (
        df.groupby("Genre")
        .agg(
            total_games=("Name", "count"),
            total_global_sales=("Global_Sales", "sum"),
            average_global_sales=("Global_Sales", "mean")
        )
        .reset_index()
        .sort_values(
            by="total_global_sales",
            ascending=False
        )
    )

    return genre_data.round(3).to_dict(orient="records")


# ==========================================
# PLATFORM ANALYTICS API
# ==========================================

@app.get("/api/platforms")
def get_platform_analytics():
    platform_data = (
        df.groupby("Platform")
        .agg(
            total_games=("Name", "count"),
            total_global_sales=("Global_Sales", "sum"),
            average_global_sales=("Global_Sales", "mean")
        )
        .reset_index()
        .sort_values(
            by="total_global_sales",
            ascending=False
        )
    )

    return platform_data.round(3).to_dict(orient="records")


# ==========================================
# PUBLISHER ANALYTICS API
# ==========================================

@app.get("/api/publishers")
def get_publisher_analytics():
    publisher_data = (
        df.groupby("Publisher")
        .agg(
            total_games=("Name", "count"),
            total_global_sales=("Global_Sales", "sum"),
            average_global_sales=("Global_Sales", "mean")
        )
        .reset_index()
        .sort_values(
            by="total_global_sales",
            ascending=False
        )
        .head(10)
    )

    return publisher_data.round(3).to_dict(orient="records")


# ==========================================
# YEARLY SALES ANALYTICS API
# ==========================================

@app.get("/api/yearly-sales")
def get_yearly_sales():
    yearly_data = (
        df.groupby("Year_of_Release")
        .agg(
            total_games=("Name", "count"),
            total_global_sales=("Global_Sales", "sum"),
            average_global_sales=("Global_Sales", "mean")
        )
        .reset_index()
        .sort_values(by="Year_of_Release")
    )

    yearly_data["Year_of_Release"] = (
        yearly_data["Year_of_Release"].astype(int)
    )

    return yearly_data.round(3).to_dict(orient="records")


# ==========================================
# REGIONAL SALES ANALYTICS API
# ==========================================

@app.get("/api/regional-sales")
def get_regional_sales():
    regional_data = {
        "North America": round(df["NA_Sales"].sum(), 3),
        "Europe": round(df["EU_Sales"].sum(), 3),
        "Japan": round(df["JP_Sales"].sum(), 3),
        "Other": round(df["Other_Sales"].sum(), 3)
    }

    return [
        {
            "region": region,
            "total_sales": sales
        }
        for region, sales in regional_data.items()
    ]


# ==========================================
# GAMES SEARCH AND FILTER API
# ==========================================

@app.get("/api/games")
def get_games(
    search: str = "",
    genre: str = "",
    platform: str = "",
    limit: int = 50
):
    games_data = df.copy()

    # Search by game name
    if search:
        games_data = games_data[
            games_data["Name"].str.contains(
                search.strip(),
                case=False,
                na=False,
                regex=False
            )
        ]

    # Filter by genre
    if genre:
        games_data = games_data[
            games_data["Genre"].str.strip().str.lower()
            == genre.strip().lower()
        ]

    # Filter by platform
    if platform:
        games_data = games_data[
            games_data["Platform"].str.strip().str.lower()
            == platform.strip().lower()
        ]

    # Limit results between 1 and 100
    limit = max(1, min(limit, 100))

    return games_data.head(limit).fillna("").to_dict(
        orient="records"
    )


# ==========================================
# MACHINE LEARNING SALES PREDICTION API
# ==========================================

@app.post("/api/predict")
def predict_sales(game: GameData):
    input_data = pd.DataFrame([game.model_dump()])

    prediction = model.predict(input_data)

    return {
        "predicted_global_sales": round(
            float(prediction[0]), 3
        ),
        "unit": "million units"
    }


# ==========================================
# GAME SCOPE AI CHATBOT API
# ==========================================

@app.post("/api/chat")
def chat_with_gamescope(data: dict):

    question = data.get("question", "").strip()

    # Check empty question
    if not question:
        return {
            "answer": "Please enter a question.",
            "sources": []
        }

    # Search the knowledge base
    results = search_knowledge(question, top_k=5)

    # Check whether results were found
    if not results:
        return {
            "answer": (
                "Sorry, I could not find relevant information "
                "in the GameScope knowledge base."
            ),
            "sources": []
        }

    # Get the highest-ranked result
    best_result = results[0]

    # Extract the answer
    answer = best_result["content"].strip()

    # Return answer and source
    return {
        "answer": answer,
        "sources": [best_result["source"]]
    }

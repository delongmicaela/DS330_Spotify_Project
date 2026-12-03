
import pandas as pd
from pathlib import Path

# Load the dataset
data_dir = Path(__file__).resolve().parent / "data"
df = pd.read_csv(data_dir / "dataset.csv")

print("Original shape:", df.shape)

# Clean the dataset
df = df.drop(columns=["Unnamed: 0"], errors="ignore")
df = df.dropna()
df = df.drop_duplicates(subset=["track_id", "track_genre"])

# Create popularity categories
df["popularity_group"] = pd.cut(
    df["popularity"],
    bins=[-1, 39, 69, 100],
    labels=["Low", "Medium", "High"]
)

df["high_popularity"] = (df["popularity"] >= 70).astype(int)

# Audio features
features = [
    "danceability",
    "energy",
    "valence",
    "tempo",
    "acousticness",
    "speechiness",
    "instrumentalness",
    "liveness",
    "loudness"
]

# Derive genre statistics for the treemap
genre_stats = df.groupby("track_genre").agg(
    track_count=("track_id", "count"),
    avg_popularity=("popularity", "mean"),
    median_popularity=("popularity", "median"),
    popular_tracks=("high_popularity", "sum")
).reset_index()

genre_stats["popular_percentage"] = (
    genre_stats["popular_tracks"] /
    genre_stats["track_count"] * 100
)

# Calculate correlations for the heatmap
correlations = []

for genre, group in df.groupby("track_genre"):
    for feature in features:
        correlations.append({
            "genre": genre,
            "feature": feature,
            "correlation": group[feature].corr(group["popularity"])
        })

correlations = pd.DataFrame(correlations)

# Export processed datasets
df.to_csv(data_dir / "cleaned_spotify.csv", index=False)
genre_stats.to_csv(data_dir / "genre_stats.csv", index=False)
correlations.to_csv(data_dir / "correlations.csv", index=False)

print("Cleaned shape:", df.shape)
print("Unique tracks:", df["track_id"].nunique())
print("Genres:", df["track_genre"].nunique())
print("Average popularity:", round(df["popularity"].mean(), 2))
print("Preprocessing complete!")

import pandas as pd


def read_collisions(path):
    df = pd.read_csv(path)
    df["X"] = pd.to_numeric(df["X"], errors="coerce")
    df["Y"] = pd.to_numeric(df["Y"], errors="coerce")
    return df.dropna(subset=["X", "Y"])


def select_fields(df, fields):
    fields_present = [c for c in fields if c in df.columns]
    return df[fields_present].copy()


def write_json(df, path):
    df.to_json(path, orient="records", indent=2)

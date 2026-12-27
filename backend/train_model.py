import joblib, pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import make_pipeline

df = pd.read_csv("data/karnataka_crops.csv")
# weight = share of that district-season-year's cultivated area used by the crop
df["w"] = df.Area / df.groupby(["District", "Season", "Crop_Year"]).Area.transform("sum")

def fit(data):
    m = make_pipeline(OneHotEncoder(handle_unknown="ignore"),
        RandomForestClassifier(n_estimators=100, min_samples_leaf=3, random_state=42, n_jobs=-1))
    m.fit(data[["District", "Season"]], data.Crop, randomforestclassifier__sample_weight=data.w)
    return m

# Evaluate on recent years the model has not seen
train, test = df[df.Crop_Year <= 2015], df[df.Crop_Year > 2015]
m = fit(train)
hit = total = 0
for key, g in test.groupby(["District", "Season"]):
    p = m.predict_proba(pd.DataFrame([key], columns=["District", "Season"]))[0]
    top5 = m.classes_[p.argsort()[::-1][:5]]
    hit += g[g.Crop.isin(top5)].Area.sum()
    total += g.Area.sum()
print(f"Top-5 crops cover {hit/total:.1%} of the area actually sown in 2016-2019")
joblib.dump(fit(df), "model.joblib")
print("Saved model.joblib")

from flask import Flask, jsonify
import yfinance as yf
import numpy as np
from sklearn.linear_model import LinearRegression

app = Flask(__name__)

def predict_price(symbol):
    data = yf.download(symbol, period="1y")

    if data.empty:
        raise Exception("No data")

    prices = data['Close'].values
    X = np.arange(len(prices)).reshape(-1, 1)
    y = prices

    model = LinearRegression()
    model.fit(X, y)

    next_day = np.array([[len(prices)]])
    prediction = model.predict(next_day)

    return float(prediction[0])

@app.route("/predict/<symbol>")
def predict(symbol):
    try:
        price = predict_price(symbol)
        return jsonify({"predicted_price": price})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(port=6000)
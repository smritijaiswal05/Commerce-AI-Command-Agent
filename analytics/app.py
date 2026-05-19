import requests
import pandas as pd

def run_analytics():
    # 1. Ask the Manager for the notes
    response = requests.get('http://localhost:5000/messages')
    data = response.json()

    # 2. Put notes into a table
    df = pd.DataFrame(data)
    
    if not df.empty:
        print("--- Support Stats ---")
        print(f"Total Messages: {len(df)}")
        print(f"User Messages: {len(df[df['sender'] == 'user'])}")
        print(f"AI Responses: {len(df[df['sender'] == 'ai'])}")
    else:
        print("No data yet!")

if __name__ == "__main__":
    run_analytics()
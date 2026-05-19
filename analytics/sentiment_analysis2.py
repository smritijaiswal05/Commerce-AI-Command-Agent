import os
from pymongo import MongoClient
from textblob import TextBlob

def run_sentiment_pipeline():
    print("Loading Conversational Sentiment Analysis Pipeline...")
    
    # 1. Establish secure connectivity to the active MongoDB instance
    try:
        client = MongoClient("mongodb://localhost:27017/")
        db = client["supportDB"]
        messages_collection = db["messages"]
    except Exception as e:
        print(f"Database Connectivity Failure: {e}")
        return

    # 2. Extract live chat records matching user strings
    user_queries = list(messages_collection.find({"sender": "user"}))
    total_queries = len(user_queries)

    if total_queries == 0:
        print("\n Analytical Ledger Empty: No user interactions found in the 'messages' collection yet.")
        print("Go to your frontend web UI, type a few sentences, and rerun this tool!")
        return

    # 3. Process natural language polarity matrices
    positive_count = 0
    neutral_count = 0
    negative_count = 0
    
    sample_records = []

    for record in user_queries:
        text = record.get("text", "")
        # Compute semantic polarity score using TextBlob (-1.0 to +1.0 scale)
        analysis = TextBlob(text)
        polarity = analysis.sentiment.polarity
        
        # Categorize metrics based on geometric thresholding boundary parameters
        if polarity > 0.1:
            sentiment_label = "POSITIVE🟢"
            positive_count += 1
        elif polarity < -0.1:
            sentiment_label = "NEGATIVE🔴"
            negative_count += 1
        else:
            sentiment_label = "NEUTRAL🟡"
            neutral_count += 1
            
        sample_records.append((text[:60], sentiment_label, polarity))

    # 4. Calculate final statistical breakdown values
    pos_percentage = (positive_count / total_queries) * 100
    neu_percentage = (neutral_count / total_queries) * 100
    neg_percentage = (negative_count / total_queries) * 100

    # 5. Output a stunning presentation-ready terminal dashboard layout
    print("\n" + "="*60)
    print("COMMERCE AI AGENT - LIVE CUSTOMER SENTIMENT REPORT")
    print("="*60)
    print(f"Total Customer Phrases Analyzed : {total_queries}")
    print("-"*60)
    print(f"🟢 Positive Sentiment Volume     : {positive_count} ({pos_percentage:.1f}%)")
    print(f"🟡 Neutral Sentiment Volume      : {neutral_count} ({neu_percentage:.1f}%)")
    print(f"🔴 Negative Sentiment Volume     : {negative_count} ({neg_percentage:.1f}%)")
    print("="*60)
    
    print("\n📋 REAL-TIME TRANSACTION LOG SAMPLES (MAX 5):")
    print("-"*60)
    for text_sample, label, score in sample_records[-5:]:
        print(f" Text  : \"{text_sample}...\"")
        print(f" Class : {label} (Polarity Score: {score:.2f})")
        print("-"*30)
    print("="*60 + "\n")

if __name__ == "__main__":
    run_sentiment_pipeline()
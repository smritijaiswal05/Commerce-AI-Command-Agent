import pymongo
from textblob import TextBlob
import matplotlib.pyplot as plt

# 1. Connect to your Filing Cabinet
client = pymongo.MongoClient("mongodb://localhost:27017/")
db = client["supportDB"]
collection = db["messages"]

# 2. Fetch messages and analyze mood
sentiments = []
for msg in collection.find({"sender": "user"}): # Only analyze what the human said
    analysis = TextBlob(msg['text'])
    sentiments.append(analysis.sentiment.polarity) # Score from -1 (Angry) to 1 (Happy)

# 3. Create a quick Graph
plt.hist(sentiments, bins=10, color='skyblue', edgecolor='black')
plt.title('User Satisfaction Distribution')
plt.xlabel('Sentiment Score (-1 to 1)')
plt.ylabel('Number of Messages')
plt.show()
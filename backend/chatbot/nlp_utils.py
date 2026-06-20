import string
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from .data import faqs

# Ensure the required NLTK datasets are downloaded.
try:
    nltk.data.find('tokenizers/punkt')
    nltk.data.find('tokenizers/punkt_tab')
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('punkt')
    nltk.download('punkt_tab')
    nltk.download('stopwords')

def preprocess_text(text):
    """
    Preprocess the text:
    - lowercase
    - remove punctuation
    - tokenize
    - remove stopwords
    """
    # Lowercase
    text = text.lower()
    
    # Remove punctuation
    text = text.translate(str.maketrans('', '', string.punctuation))
    
    # Tokenize
    tokens = word_tokenize(text)
    
    # Remove stopwords
    stop_words = set(stopwords.words('english'))
    filtered_tokens = [word for word in tokens if word not in stop_words]
    
    # Re-join tokens into a single string for vectorization
    return " ".join(filtered_tokens)

# Preprocess all FAQ questions once at startup
faq_questions = [faq["question"] for faq in faqs]
preprocessed_faq_questions = [preprocess_text(q) for q in faq_questions]

# Initialize TF-IDF Vectorizer and fit on the preprocessed FAQ questions
vectorizer = TfidfVectorizer()
# We fit the vectorizer on the preprocessed questions to learn the vocabulary
tfidf_matrix = vectorizer.fit_transform(preprocessed_faq_questions)

def get_best_faq_match(user_question, threshold=0.2):
    """
    Find the closest FAQ using TF-IDF and Cosine Similarity.
    """
    preprocessed_user_q = preprocess_text(user_question)
    
    # Transform the user question using the pre-fitted vectorizer
    user_tfidf = vectorizer.transform([preprocessed_user_q])
    
    # Calculate cosine similarity between user question and all FAQ questions
    similarities = cosine_similarity(user_tfidf, tfidf_matrix).flatten()
    
    # Find the index of the highest similarity score
    best_match_idx = similarities.argmax()
    best_score = similarities[best_match_idx]
    
    # Check against a threshold to ensure we don't return an irrelevant answer
    if best_score < threshold:
        return {
            "answer": "Sorry, I could not find a relevant answer. Please try asking in another way.",
            "score": float(best_score)
        }
        
    return {
        "question_matched": faqs[best_match_idx]["question"],
        "answer": faqs[best_match_idx]["answer"],
        "score": float(best_score)
    }

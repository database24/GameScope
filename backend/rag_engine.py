
import os
import shutil

from fastembed import TextEmbedding
from langchain_core.embeddings import Embeddings
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter


# ==========================================
# 1. CUSTOM FASTEMBED SEMANTIC EMBEDDINGS
# ==========================================

class GameScopeEmbeddings(Embeddings):

    def __init__(self):
        self.model = TextEmbedding(
            model_name="BAAI/bge-small-en-v1.5"
        )

    def embed_documents(self, texts):
        vectors = self.model.embed(texts)
        return [vector.tolist() for vector in vectors]

    def embed_query(self, text):
        vector = next(self.model.query_embed(text))
        return vector.tolist()


embeddings = GameScopeEmbeddings()


# ==========================================
# 2. FILE PATHS
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

KNOWLEDGE_FILE = os.path.join(
    BASE_DIR,
    "knowledge_base",
    "game_market_guide.txt"
)

INDEX_DIR = os.path.join(
    BASE_DIR,
    "faiss_semantic_index"
)


# ==========================================
# 3. LOAD KNOWLEDGE DOCUMENT
# ==========================================

def load_document():

    with open(KNOWLEDGE_FILE, "r", encoding="utf-8") as file:
        text = file.read()

    return Document(
        page_content=text,
        metadata={
            "source": "game_market_guide.txt"
        }
    )


# ==========================================
# 4. BUILD SEMANTIC FAISS INDEX
# ==========================================

def build_index():

    print("\nLoading GameScope knowledge base...")

    document = load_document()

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=250,
        chunk_overlap=40,
        separators=["\n\n", "\n", ". ", " ", ""]
    )

    chunks = splitter.split_documents([document])

    print(f"Created {len(chunks)} document chunks.")

    print("\nGenerating semantic embeddings...")

    vector_store = FAISS.from_documents(
        chunks,
        embeddings
    )

    # Save the newly created index
    vector_store.save_local(INDEX_DIR)

    print("\nSemantic FAISS index created successfully!")

    return vector_store


# ==========================================
# 5. LOAD SAVED INDEX
# ==========================================

def load_index():

    if not os.path.exists(INDEX_DIR):
        return build_index()

    return FAISS.load_local(
        INDEX_DIR,
        embeddings,
        allow_dangerous_deserialization=True
    )


# ==========================================
# 6. SEARCH KNOWLEDGE BASE
# ==========================================

def search_knowledge(question, top_k=5):

    vector_store = load_index()

    results = vector_store.similarity_search_with_score(
        question,
        k=top_k
    )

    search_results = []

    for document, distance in results:

        search_results.append({
            "content": document.page_content,
            "source": document.metadata.get(
                "source",
                "Unknown"
            ),
            "relevance": round(
                1 / (1 + max(float(distance), 0)),
                4
            )
        })

    return search_results


# ==========================================
# 7. TEST THE RAG SYSTEM
# ==========================================

if __name__ == "__main__":

    print("\nBuilding GameScope semantic knowledge index...")

    # Remove old index so the new chunking is applied
    if os.path.exists(INDEX_DIR):
        shutil.rmtree(INDEX_DIR)
        print("Old FAISS index removed.")

    build_index()

    test_questions = [
        "Which genre has the highest number of games?",
        "Which gaming platform has the highest number of games?",
        "Which region has the highest video game sales?"
    ]

    for question in test_questions:

        print("\n" + "=" * 60)
        print("\nTest Question:", question)

        results = search_knowledge(
            question,
            top_k=3
        )

        for result in results:

            print("\nSource:", result["source"])
            print("Content:", result["content"])
            print("Relevance:", result["relevance"])

    print("\nAll semantic RAG tests completed.")

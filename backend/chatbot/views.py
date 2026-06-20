from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .nlp_utils import get_best_faq_match

@api_view(['POST'])
def chatbot_response(request):
    """
    API endpoint that receives a user question and returns the best matching FAQ answer.
    Expects JSON: { "question": "user's question here" }
    """
    try:
        user_question = request.data.get('question', '').strip()
        
        if not user_question:
            return Response(
                {"error": "Please provide a valid question."}, 
                status=status.HTTP_400_BAD_REQUEST
            )
            
        # Get the best match using our NLP utility
        match_result = get_best_faq_match(user_question)
        
        # We always return HTTP 200 with the answer (even if it's the fallback answer)
        return Response({
            "answer": match_result["answer"],
            "score": match_result["score"],
            "matched_question": match_result.get("question_matched", None)
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        # Proper error handling as per requirements
        return Response(
            {"error": f"An error occurred while processing your request: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

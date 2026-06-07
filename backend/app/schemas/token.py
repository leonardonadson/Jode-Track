from pydantic import BaseModel


class Token(BaseModel):
    """Payload de resposta retornado após login bem-sucedido."""
 
    access_token: str
    token_type: str = "bearer"
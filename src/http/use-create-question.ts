import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateQuestionRequest } from './types/create-question-request';
import type { CreateQuestionResponse } from './types/create-question-response';

//passando o room id por param para ter acesso a ele em toda funcao, com o objetivo de usar o invalidateQueries
export function useCreateQuestion(roomId: string) {
  const queryClient = useQueryClient();

  //Mutation sempre que for criação, edição ou remoção CUD
  return useMutation({
    mutationFn: async (data: CreateQuestionRequest) => {
      const response = await fetch(
        `http://localhost:3333/rooms/${roomId}/questions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        }
      );

      const result: CreateQuestionResponse = await response.json();

      return result;
    },

    onSuccess: () => {
      //Vai refazer todas as queries que tem essa chave, nesse casso a query do use-rooms
      queryClient.invalidateQueries({ queryKey: ['get-questions', roomId] });
    },
  });
}

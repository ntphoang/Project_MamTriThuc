import { create } from 'zustand';

type AuthFormState = {
  isSubmitting: boolean;
  setIsSubmitting: (isSubmitting: boolean) => void;
};

export const useAuthFormStore = create<AuthFormState>((set) => ({
  isSubmitting: false,
  setIsSubmitting: (isSubmitting) => set({ isSubmitting }),
}));

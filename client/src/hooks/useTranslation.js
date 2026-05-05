import { useLanguage } from '../context/LanguageContext';

const useTranslation = () => {
  const { t, language, switchLanguage } = useLanguage();
  return { t, language, switchLanguage };
};

export default useTranslation;
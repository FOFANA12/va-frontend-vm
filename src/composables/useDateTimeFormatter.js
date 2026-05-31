import { useI18n } from 'vue-i18n';
import moment from 'moment';


export function useDateTimeFormatter() {
  const { locale } = useI18n();

  const formatDate = (date, format = 'DD/MM/YYYY') => {
    try {
      // Essayer d'abord DD/MM/YYYY (format de l'API), puis ISO 8601 en fallback
      let m = moment(date, 'DD/MM/YYYY', true);
      if (!m.isValid()) m = moment(date, moment.ISO_8601, true);
      if (!m.isValid()) return null;
      return m.locale(locale.value).format(format);
    } catch {
      return null;
    }
  };

  const formatDatetime = (datetime, format = 'DD/MM/YYYY [à] HH:mm') => {
    try {
      // Essayer d'abord DD/MM/YYYY, puis ISO 8601 en fallback
      let m = moment(datetime, 'DD/MM/YYYY', true);
      if (!m.isValid()) m = moment(datetime, moment.ISO_8601, true);
      if (!m.isValid()) return null;
      return m.locale(locale.value).format(format);
    } catch {
      return null;
    }
  };

  const parse = (value, inputFormat) => {
    const m = inputFormat ? moment(value, inputFormat, true) : moment(value);
    return m.isValid() ? m.locale(locale.value) : null;
  };

  return {
    formatDate,
    formatDatetime,
    parse,
  };
}

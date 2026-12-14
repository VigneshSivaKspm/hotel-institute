import { useEffect } from 'react';
import { INSTITUTE_INFO } from '../utils/constants';

export function useDocumentTitle(pageTitle) {
  useEffect(() => {
    document.title = pageTitle
      ? `${pageTitle} | ${INSTITUTE_INFO.shortName} ERP`
      : `${INSTITUTE_INFO.shortName} | ERP & Virtual Hotel Training`;
  }, [pageTitle]);
}

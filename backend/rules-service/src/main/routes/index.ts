import '../config/module-alias';

import { Service } from '@sap/cds';

import { translator } from '@/main/factories/utils/translator';

export default (service: Service) => {
    // Language middleware
    service.before('*', async (request: any) => {
        const language = request?.headers['accept-language']?.split(',')[0] || 'en';
        request._language = language;
    });

    // Add your handlers here
    // service.on('processOrder', async (request: any) => {
    //     return translator.withLanguage(request._language, async () => {
    //         // Handler implementation
    //     });
    // });
};

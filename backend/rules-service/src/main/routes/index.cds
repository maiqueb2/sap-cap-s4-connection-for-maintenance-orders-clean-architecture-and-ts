using { db.models } from '../../../../db/models';

@path: '/api/rules'
@requires: 'authenticated-user'
service RulesService {
    // Define your entities here
    // entity Products as projection on models.Products;
}

// Functions (read-only operations)
// extend service RulesService with {
//     function getStatistics() returns String;
// }

// Actions (write operations)
// extend service RulesService with {
//     action processOrder(orderId: UUID) returns String;
// }

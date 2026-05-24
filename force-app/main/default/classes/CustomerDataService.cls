public with sharing class CustomerDataService {

    public class CustomerData {
        @AuraEnabled public Customer__c customer { get; set; }
        @AuraEnabled public List<Prescription__c> prescriptions { get; set; }
        @AuraEnabled public List<Glasses__c> glasses { get; set; }
        @AuraEnabled public List<Visit__c> visits { get; set; }
    }

    @AuraEnabled(cacheable=true)
    public static CustomerData getCustomerData(Id customerId) {
        CustomerData result = new CustomerData();
        result.customer = [
            SELECT Id, Name, FirstName__c, LastName__c, FirstNameKana__c, LastNameKana__c,
                   Phone__c, Email__c, BirthDate__c, Gender__c, PostalCode__c, Address__c, Notes__c
            FROM Customer__c
            WHERE Id = :customerId
            LIMIT 1
        ];
        result.prescriptions = [
            SELECT Id, Name, PrescriptionDate__c, EyeDoctor__c,
                   RightSphere__c, RightCylinder__c, RightAxis__c,
                   LeftSphere__c, LeftCylinder__c, LeftAxis__c,
                   AddPower__c, RightPD__c, LeftPD__c, Notes__c
            FROM Prescription__c
            WHERE Customer__c = :customerId
            ORDER BY PrescriptionDate__c DESC
        ];
        result.glasses = [
            SELECT Id, Name, Prescription__c, FrameBrand__c, FrameModel__c,
                   FrameColor__c, LensType__c, LensBrand__c, LensCoating__c,
                   PurchaseDate__c, Price__c, Status__c, Notes__c
            FROM Glasses__c
            WHERE Customer__c = :customerId
            ORDER BY PurchaseDate__c DESC
        ];
        result.visits = [
            SELECT Id, Name, VisitDate__c, Purpose__c, Notes__c,
                   StaffName__c, NextVisitDate__c, Amount__c
            FROM Visit__c
            WHERE Customer__c = :customerId
            ORDER BY VisitDate__c DESC
        ];
        return result;
    }

    @AuraEnabled
    public static CustomerData saveCustomerWithRelations(CustomerData data) {
        Savepoint sp = Database.setSavepoint();
        try {
            if (data.customer.LastName__c != null) {
                String fullName = data.customer.LastName__c;
                if (data.customer.FirstName__c != null) {
                    fullName += ' ' + data.customer.FirstName__c;
                }
                data.customer.Name = fullName;
            }
            upsert data.customer;
            Id customerId = data.customer.Id;

            if (data.prescriptions != null) {
                for (Prescription__c p : data.prescriptions) {
                    p.Customer__c = customerId;
                }
                upsert data.prescriptions;
            }

            if (data.glasses != null) {
                for (Glasses__c g : data.glasses) {
                    g.Customer__c = customerId;
                }
                upsert data.glasses;
            }

            if (data.visits != null) {
                for (Visit__c v : data.visits) {
                    v.Customer__c = customerId;
                }
                upsert data.visits;
            }

            return getCustomerData(customerId);
        } catch (Exception e) {
            Database.rollback(sp);
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static List<Customer__c> searchCustomersAdvanced(
        String name, String phone, String logicalOp, String sortField, String sortDir
    ) {
        String query = 'SELECT Id, Name, FirstName__c, LastName__c, FirstNameKana__c, '
                     + 'Phone__c, Email__c, BirthDate__c, Gender__c, Address__c '
                     + 'FROM Customer__c';
        List<String> conditions = new List<String>();

        Boolean hasName = name != null && String.isNotBlank(name);
        Boolean hasPhone = phone != null && String.isNotBlank(phone);

        if (hasName) {
            String term = '\'%' + String.escapeSingleQuotes(name) + '%\'';
            conditions.add('(Name LIKE ' + term
                         + ' OR LastName__c LIKE ' + term
                         + ' OR FirstName__c LIKE ' + term
                         + ' OR LastNameKana__c LIKE ' + term
                         + ' OR FirstNameKana__c LIKE ' + term + ')');
        }
        if (hasPhone) {
            String term = '\'%' + String.escapeSingleQuotes(phone) + '%\'';
            conditions.add('(Phone__c LIKE ' + term + ')');
        }

        if (!conditions.isEmpty()) {
            String op = 'AND';
            if (logicalOp == 'OR') op = 'OR';
            query += ' WHERE ' + String.join(conditions, ' ' + op + ' ');
        }

        String orderField = 'LastName__c';
        if (sortField == 'Name') orderField = 'Name';
        else if (sortField == 'Phone__c') orderField = 'Phone__c';
        else if (sortField == 'BirthDate__c') orderField = 'BirthDate__c';
        else if (sortField == 'CreatedDate') orderField = 'CreatedDate';

        String order = 'ASC';
        if (sortDir == 'DESC') order = 'DESC';

        query += ' ORDER BY ' + orderField + ' ' + order + ', Id ASC';
        query += ' LIMIT 50';

        return Database.query(query);
    }
}

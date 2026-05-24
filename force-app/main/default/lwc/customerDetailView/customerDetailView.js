import { LightningElement, api, wire, track } from 'lwc';
import getCustomerData from '@salesforce/apex/CustomerDataService.getCustomerData';

const COLUMNS_PRESCRIPTION = [
    { label: '処方番号', fieldName: 'Name' },
    { label: '処方日', fieldName: 'PrescriptionDate__c', type: 'date' },
    { label: '右(S)', fieldName: 'RightSphere__c', type: 'number', cellAttributes: { alignment: 'left' } },
    { label: '右(C)', fieldName: 'RightCylinder__c', type: 'number' },
    { label: '右(A)', fieldName: 'RightAxis__c', type: 'number' },
    { label: '左(S)', fieldName: 'LeftSphere__c', type: 'number' },
    { label: '左(C)', fieldName: 'LeftCylinder__c', type: 'number' },
    { label: '左(A)', fieldName: 'LeftAxis__c', type: 'number' },
    { label: 'ADD', fieldName: 'AddPower__c', type: 'number' },
    { label: 'PD', fieldName: 'RightPD__c', type: 'number' },
];

const COLUMNS_GLASSES = [
    { label: '眼鏡番号', fieldName: 'Name' },
    { label: 'ブランド', fieldName: 'FrameBrand__c' },
    { label: 'モデル', fieldName: 'FrameModel__c' },
    { label: '色', fieldName: 'FrameColor__c' },
    { label: 'レンズ', fieldName: 'LensType__c' },
    { label: '購入日', fieldName: 'PurchaseDate__c', type: 'date' },
    { label: '価格', fieldName: 'Price__c', type: 'currency' },
    { label: 'ステータス', fieldName: 'Status__c' },
];

const COLUMNS_VISIT = [
    { label: '来店番号', fieldName: 'Name' },
    { label: '来店日', fieldName: 'VisitDate__c', type: 'datetime' },
    { label: '目的', fieldName: 'Purpose__c' },
    { label: '担当者', fieldName: 'StaffName__c' },
    { label: '次回予定', fieldName: 'NextVisitDate__c', type: 'date' },
    { label: '金額', fieldName: 'Amount__c', type: 'currency' },
];

export default class CustomerDetailView extends LightningElement {
    @api recordId;
    @track data;
    @track error;

    prescriptionColumns = COLUMNS_PRESCRIPTION;
    glassesColumns = COLUMNS_GLASSES;
    visitColumns = COLUMNS_VISIT;

    @wire(getCustomerData, { customerId: '$recordId' })
    wiredData({ error, data }) {
        if (data) {
            this.data = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.data = undefined;
        }
    }

    get customer() {
        return this.data?.customer;
    }

    get prescriptions() {
        return this.data?.prescriptions;
    }

    get glasses() {
        return this.data?.glasses;
    }

    get visits() {
        return this.data?.visits;
    }

    get hasPrescriptions() {
        return this.prescriptions?.length > 0;
    }

    get hasGlasses() {
        return this.glasses?.length > 0;
    }

    get hasVisits() {
        return this.visits?.length > 0;
    }

    get genderLabel() {
        const map = { Male: '男性', Female: '女性', Other: 'その他' };
        return map[this.customer?.Gender__c] || '';
    }
}

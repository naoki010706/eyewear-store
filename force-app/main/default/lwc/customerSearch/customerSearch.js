import { LightningElement, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import searchAdvanced from '@salesforce/apex/CustomerDataService.searchCustomersAdvanced';

const COLUMNS = [
    { label: '顧客名', fieldName: 'nameUrl', type: 'url', typeAttributes: { label: { fieldName: 'Name' }, tooltip: { fieldName: 'Name' } }, sortable: true },
    { label: 'フリガナ', fieldName: 'LastNameKana__c' },
    { label: '電話番号', fieldName: 'Phone__c', sortable: true },
    { label: 'メール', fieldName: 'Email__c' },
    { label: '生年月日', fieldName: 'BirthDate__c', type: 'date', sortable: true },
    { label: '性別', fieldName: 'Gender__c' },
];

export default class CustomerSearch extends NavigationMixin(LightningElement) {
    @track name = '';
    @track phone = '';
    @track logicalOp = 'AND';
    @track results;
    @track error;
    @track sortField = 'Name';
    @track sortDir = 'ASC';
    @track isLoading = false;

    columns = COLUMNS;

    logicalOptions = [
        { label: 'AND（すべて一致）', value: 'AND' },
        { label: 'OR（いずれか一致）', value: 'OR' }
    ];

    handleInput(event) {
        const field = event.target.dataset.field;
        if (field === 'name') this.name = event.target.value;
        else if (field === 'phone') this.phone = event.target.value;
    }

    handleLogicalChange(event) {
        this.logicalOp = event.detail.value;
    }

    handleSearch() {
        if (!this.name && !this.phone) return;
        this.isLoading = true;
        this.error = undefined;

        searchAdvanced({
            name: this.name,
            phone: this.phone,
            logicalOp: this.logicalOp,
            sortField: this.sortField,
            sortDir: this.sortDir
        })
            .then(data => {
                this.isLoading = false;
                if (data.length === 1) {
                    this[NavigationMixin.Navigate]({
                        type: 'standard__recordPage',
                        attributes: {
                            recordId: data[0].Id,
                            objectApiName: 'Customer__c',
                            actionName: 'view'
                        }
                    });
                } else {
                    this.results = data.map(r => ({
                        ...r,
                        nameUrl: '/' + r.Id
                    }));
                }
            })
            .catch(err => {
                this.isLoading = false;
                this.error = err.body?.message;
            });
    }

    handleKeyUp(event) {
        if (event.key === 'Enter') this.handleSearch();
    }

    handleRowAction(event) {
        const row = event.detail.row;
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: row.Id,
                objectApiName: 'Customer__c',
                actionName: 'view'
            }
        });
    }

    handleSort(event) {
        const { fieldName, sortDirection } = event.detail;
        this.sortField = fieldName;
        this.sortDir = sortDirection;
        if (this.results) this.handleSearch();
    }

    get hasResults() {
        return this.results && this.results.length > 0;
    }

    get resultCount() {
        return this.results ? this.results.length + '件見つかりました' : '';
    }
}

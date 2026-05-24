import { LightningElement, track } from 'lwc';
import saveCustomerWithRelations from '@salesforce/apex/CustomerDataService.saveCustomerWithRelations';

export default class CustomerCreateForm extends LightningElement {
    @track customer = {
        FirstName__c: '',
        LastName__c: '',
        FirstNameKana__c: '',
        LastNameKana__c: '',
        Phone__c: '',
        Email__c: '',
        BirthDate__c: '',
        Gender__c: '',
        PostalCode__c: '',
        Address__c: '',
        Notes__c: ''
    };

    @track prescription = {
        PrescriptionDate__c: '',
        EyeDoctor__c: '',
        RightSphere__c: null,
        RightCylinder__c: null,
        RightAxis__c: null,
        LeftSphere__c: null,
        LeftCylinder__c: null,
        LeftAxis__c: null,
        AddPower__c: null,
        RightPD__c: null,
        LeftPD__c: null,
        Notes__c: ''
    };

    @track glasses = {
        FrameBrand__c: '',
        FrameModel__c: '',
        FrameColor__c: '',
        LensType__c: '',
        LensBrand__c: '',
        LensCoating__c: '',
        PurchaseDate__c: '',
        Price__c: null,
        Status__c: 'Active',
        Notes__c: ''
    };

    @track visit = {
        VisitDate__c: '',
        Purpose__c: '',
        Notes__c: '',
        StaffName__c: '',
        NextVisitDate__c: '',
        Amount__c: null
    };

    @track isLoading = false;
    @track message = '';

    get messageClass() {
        return this.message.includes('保存') ? 'slds-text-color_success' : 'slds-text-color_error';
    }

    genderOptions = [
        { label: '男性', value: 'Male' },
        { label: '女性', value: 'Female' },
        { label: 'その他', value: 'Other' }
    ];

    lensTypeOptions = [
        { label: '単焦点', value: 'SingleVision' },
        { label: '遠近両用', value: 'Progressive' },
        { label: '二重焦点', value: 'Bifocal' },
        { label: '中近', value: 'NearIntermediate' },
        { label: 'パソコン用', value: 'Computer' }
    ];

    coatingOptions = [
        { label: 'なし', value: 'None' },
        { label: '標準', value: 'Standard' },
        { label: 'ブルーライトカット', value: 'BlueCut' },
        { label: '反射防止', value: 'AntiReflective' },
        { label: 'UVカット', value: 'UVProtection' },
        { label: 'ミラー', value: 'Mirror' }
    ];

    statusOptions = [
        { label: '使用中', value: 'Active' },
        { label: '予備', value: 'Spare' }
    ];

    purposeOptions = [
        { label: '新規', value: 'New' },
        { label: '定期検査', value: 'RegularCheck' },
        { label: '調整', value: 'Adjustment' },
        { label: '修理', value: 'Repair' },
        { label: '受け取り', value: 'Pickup' },
        { label: 'その他', value: 'Other' }
    ];

    handleInput(event) {
        const section = event.target.dataset.section;
        const field = event.target.dataset.field;
        const value = event.target.value;
        if (section === 'customer') {
            this.customer[field] = value;
        } else if (section === 'prescription') {
            this.prescription[field] = value === '' ? null : value;
        } else if (section === 'glasses') {
            this.glasses[field] = value === '' ? null : value;
        } else if (section === 'visit') {
            this.visit[field] = value === '' ? null : value;
        }
    }

    handleSave() {
        if (!this.customer.LastName__c || !this.customer.Phone__c) {
            this.message = '顧客の姓と電話番号は必須です';
            return;
        }

        this.isLoading = true;
        this.message = '';

        const data = {
            customer: { ...this.customer },
            prescriptions: this.prescription.PrescriptionDate__c
                ? [{ ...this.prescription }]
                : [],
            glasses: this.glasses.FrameBrand__c
                ? [{ ...this.glasses }]
                : [],
            visits: this.visit.VisitDate__c
                ? [{ ...this.visit }]
                : []
        };

        saveCustomerWithRelations({ data })
            .then(result => {
                this.message = '保存しました！';
                this.isLoading = false;
                this.dispatchEvent(new CustomEvent('saved', { detail: { customerId: result.customer.Id } }));
            })
            .catch(error => {
                this.message = 'エラー: ' + error.body.message;
                this.isLoading = false;
            });
    }

    handleReset() {
        this.customer = { FirstName__c: '', LastName__c: '', FirstNameKana__c: '', LastNameKana__c: '',
            Phone__c: '', Email__c: '', BirthDate__c: '', Gender__c: '', PostalCode__c: '', Address__c: '', Notes__c: '' };
        this.prescription = { PrescriptionDate__c: '', EyeDoctor__c: '',
            RightSphere__c: null, RightCylinder__c: null, RightAxis__c: null,
            LeftSphere__c: null, LeftCylinder__c: null, LeftAxis__c: null,
            AddPower__c: null, RightPD__c: null, LeftPD__c: null, Notes__c: '' };
        this.glasses = { FrameBrand__c: '', FrameModel__c: '', FrameColor__c: '', LensType__c: '',
            LensBrand__c: '', LensCoating__c: '', PurchaseDate__c: '', Price__c: null,
            Status__c: 'Active', Notes__c: '' };
        this.visit = { VisitDate__c: '', Purpose__c: '', Notes__c: '', StaffName__c: '',
            NextVisitDate__c: '', Amount__c: null };
        this.message = '';
    }
}

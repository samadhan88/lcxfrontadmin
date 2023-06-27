import {Component, OnInit, AfterViewInit, OnDestroy} from '@angular/core';
import {ActionService, SuperMasterService,SummaryService} from '../../../../_api/index';
import {AuthIdentityService, ScriptLoaderService} from '../../../../_services/index';
import swal from 'sweetalert2';
import {Location} from '@angular/common';
import {ActivatedRoute} from '@angular/router';
import {NgxSpinnerService} from 'ngx-spinner';
import { FormBuilder, FormGroup } from '@angular/forms';

declare var $;
interface User {
  id: string;
  name: string;
  username: string;
  role: string;
  pl: string;
  plBalance: string;
  balance: string;
  pName: string;
  remark: string;
  creditRef?: string;
  avlcreditRef?: string;
  exposer?: string;
  status?: any;
  avlBalance?: string;
  playerBalance?: string;
  isBlock: {
    text: string;
    class1: string;
    class2: string;
  };
  isLock: {
    text: string;
    class1: string;
    class2: string;
  };
  smCount: string;
  mCount: string;
  cCount: string;
}

class UserObj implements User {
  id: string;
  name: string;
  username: string;
  role: string;
  pl: string;
  plBalance: string;
  creditRef?: string;
  avlcreditRef?: string;
  balance: string;
  pName: string;
  remark: string;
  isBlock: {
    text: string;
    class1: string;
    class2: string;
  };
  isLock: {
    text: string;
    class1: string;
    class2: string;
  };
  smCount: string;
  mCount: string;
  cCount: string;
}


@Component({
  selector: 'app-user',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [SuperMasterService, ActionService,SummaryService]
})

export class ReferenceComponent implements OnInit, AfterViewInit, OnDestroy {

  uid: string;
  page = { start: 1, end: 5 };
  user: any;
  aList: User[] = [];
  cItem: User;
  isEmpty = false;
  isLoading = false;
  frm:FormGroup;
  errorSummary: string;
  isSummerySubmit: boolean = false;
  isErrorShow: boolean = false;
  dataTableId = 'DataTables_sm'; 
  title = 'Reference Hyper';
  createUrl = '/users/Hyper/create';
  breadcrumb: any = [{title: 'Hyper', url: '/' }, {title: 'Reference', url: '/' }];
  balance_data:any;
  public namess:any="akask";

  constructor(
      private service: SuperMasterService,
      private service1: SummaryService,
      private service2: ActionService,
      private loadJs: ScriptLoaderService,
      private route: ActivatedRoute,
      private spinner: NgxSpinnerService,
      private formBuilder:FormBuilder,
      // tslint:disable-next-line:variable-name
      private _location: Location
  ) {
    const auth = new AuthIdentityService();

    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
      // tslint:disable-next-line:triple-equals
      if ( this.user.role == 'M1' || this.user.role == 'M2' || this.user.role == 'SM2') {
        this._location.back();
      }
    }
    this.uid = this.route.snapshot.params.uid;
    // tslint:disable-next-line:triple-equals
    if ( window.localStorage.getItem('title') != null && window.localStorage.getItem('title') != undefined ) {
      this.title = 'Reference Super Master - ' + window.localStorage.getItem('title');
    }
    
  }

  ngOnInit() {
    this.spinner.show();
    this.createForm();
    this.applyFilters();
 
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
    window.localStorage.removeItem(this.dataTableId);
  }
  createForm() {
    this.frm = this.formBuilder.group({
      amount: [''],
      remark: [''],
      tempamount: [''],
      type: [''],
      uid: [''],
      checkbox: [''],
    });
  }
  applyFilters() {
    //this.service.reference(this.uid).subscribe((res) => this.onSuccess(res));
    this.service.sMreference(this.uid).subscribe((res) => this.onSuccess(res));
    console.log(this.uid)
   
  }

  onSuccess(res) {
    if (res.status !== undefined && res.status === 1) {
      if (res.data !== undefined && res.data !== undefined) {
        $('#DataTables_sm').dataTable().fnDestroy();
        const item1 = res.data['SuperMaster'];
        const item2 = res.data['Master'];
        const item3 = res.data['Client'];
        const data: User[] = [];
        this.aList = [];
        this.balance_data = res.user_transction; 
        
        if (item1) {

          
          for (const item of item1) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.role = 'Hy';
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.remark = item.remark;
            cData.creditRef = item.cr_referance;
            cData.avlcreditRef = item.avl_credit_ref;
            cData.pName = item.pName;
            cData.smCount = item.smCount;
            cData.mCount = item.mCount;
            cData.exposer = item.expose;
            cData.avlBalance = item.avl_balance;
            cData.playerBalance = item.player_balance;
            cData.cCount = item.cCount;
            cData.isBlock = {
              text: item.isBlock === 1 ? 'Unblock' : 'Block',
              class1: item.isBlock === 1 ? 'text-success' : 'text-danger',
              class2: item.isBlock === 1 ? 'mdi-check' : 'mdi-close'
            };
            cData.isLock = {
              text: item.isLock === 1 ? 'Bet Unlock' : 'Bet Lock',
              class1: item.isLock === 1 ? 'text-success' : 'text-danger',
              class2: item.isLock === 1 ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off'
            };

            data.push(cData);
          }
        } else {
          this.isEmpty = true;
        }

        if (item2) {
          for (const item of item2) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.role = 'AG';
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.remark = item.remark;
            cData.status = item.status;
            cData.exposer = item.expose;
            cData.creditRef = item.cr_referance;
            cData.avlcreditRef = item.avl_credit_ref;
            cData.pName = item.pName;
            cData.smCount = item.smCount;
            cData.mCount = item.mCount;
            cData.avlBalance = item.avl_balance;
            cData.playerBalance = item.player_balance;
            cData.cCount = item.cCount;
            cData.isBlock = {
              text: item.isBlock === 1 ? 'Unblock' : 'Block',
              class1: item.isBlock === 1 ? 'text-success' : 'text-danger',
              class2: item.isBlock === 1 ? 'mdi-check' : 'mdi-close'
            };
            cData.isLock = {
              text: item.isLock === 1 ? 'Bet Unlock' : 'Bet Lock',
              class1: item.isLock === 1 ? 'text-success' : 'text-danger',
              class2: item.isLock === 1 ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off'
            };

            data.push(cData);
          }
        } else {
          this.isEmpty = true;
        }
        if (item3) {
          for (const item of item3) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.role = 'CL';
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.remark = item.remark;
            cData.creditRef = item.cr_referance;
            cData.avlcreditRef = item.avl_credit_ref;
            cData.exposer = item.expose;
            cData.pName = item.pName;
            cData.smCount = item.smCount;
            cData.avlBalance = item.avl_balance;
            cData.playerBalance = item.player_balance;
            cData.mCount = item.mCount;
            cData.cCount = item.cCount;
            cData.isBlock = {
              text: item.isBlock === 1 ? 'Unblock' : 'Block',
              class1: item.isBlock === 1 ? 'text-success' : 'text-danger',
              class2: item.isBlock === 1 ? 'mdi-check' : 'mdi-close'
            };
            cData.isLock = {
              text: item.isLock === 1 ? 'Bet Unlock' : 'Bet Lock',
              class1: item.isLock === 1 ? 'text-success' : 'text-danger',
              class2: item.isLock === 1 ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off'
            };

            data.push(cData);
          }
        } else {
          this.isEmpty = true;
        }

        this.aList = data;
        this.page.end = this.page.end ;
        console.log('Inside submitFormAdmin value of this.aList is:' + JSON.stringify(this.aList));
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.loadScript();
      }
    }
    this.spinner.hide();
  }
  submitFormAdmin(){
    const data= this.frm.value;
    this.service1.plusCreditReff(data,this.uid).subscribe((res) => this.oncreditReff(res));
    //console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(data));
  }
  oncreditReff(res){
    document.getElementById("close-settlement-admin").click();
    location.reload();
    //console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(res));
  }
  getFrmData(data){
    this.uid=data.id;
  }

  loadScript() {
    // tslint:disable-next-line:only-arrow-functions
    $(document).ready( function() {
      $('#DataTables_sm').DataTable({
        "scrollX": true,
        "destroy": true,
        "retrieve": true,
        "stateSave": true,
        "language": {
          "paginate": {
            "previous": "<i class='mdi mdi-chevron-left'>",
            "next": "<i class='mdi mdi-chevron-right'>"
          }
        },
        "drawCallback": function drawCallback() {
          $('.dataTables_paginate > .pagination').addClass('pagination-rounded');
        }
      }); // Complex headers with column visibility Datatable
    });

  }

  doStatusUpdate(uid, typ) {
    swal.fire({
      title: 'Are you sure to change this status ?',
      // text: 'Are you sure to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'green',
      cancelButtonColor: 'red',
      confirmButtonText: 'confirm'
    }).then((result) => {
      if (result.value) {
        if ( typ === 1 ) {
          this.service2.doBlockUnblock(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
        } else {
          this.service2.doLockUnlock(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
        }
      }
    });
  }

  onSuccessStatusUpdate(res) {
    if (res.status === 1) {
      this.applyFilters();
    }
  }
  submitForm() {
    if (this.frm.valid && this.isSummerySubmit === false && !this.isErrorShow ) {
      const data = this.frm.value; this.isSummerySubmit = true;
      console.log('Inside submitForm of settlement component value of data:' + JSON.stringify(data));
      // var encrypted= this.http.stringEncryption(data);
  //  const data1= {data2:encrypted};
      // this.service1.doSettlement(this.uid, data1).subscribe((res) => this.onSubmit(res));
    }
  }
  
  onSubmit(res) {
    if (res.status === 1) {
      document.getElementById('close-settlement').click();
      this.applyFilters();
    } else {
      this.isErrorShow = true;
      this.errorSummary = res.error.message;
    }
  }
  get frmAmount() { return this.frm.get('amount'); }
  get frmRemark() { return this.frm.get('remark'); }
}


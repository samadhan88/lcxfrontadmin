import { Component, OnInit, AfterViewInit, OnDestroy  } from '@angular/core';
import {ActionService, MasterService,SummaryService} from '../../../../_api/index';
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
  mCount: string;
  cCount: string;
}

class UserObj implements User {
  id: string;
  name: string;
  username: string;
  pl: string;
  plBalance: string;
  balance: string;
  creditRef?: string;
  avlcreditRef?: string;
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
  mCount: string;
  cCount: string;
}


@Component({
  selector: 'app-user',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [MasterService, ActionService]
})
export class ReferenceComponent implements OnInit, AfterViewInit, OnDestroy {

  page = { start: 1, end: 5 };

  uid: string;
  user: any;

  aList: User[] = [];
  cItem: User;
  frm:FormGroup;
  isEmpty = false;
  isLoading = false;
  dataTableId = 'DataTables_master';
  balance_data:any;
  title = 'Reference Agent';
  createUrl = '/users/Agent/create';
  breadcrumb: any = [{title: 'Agent', url: '/' }, {title: 'Reference', url: '/' }];

  constructor(
      private service: MasterService,
      private service2: ActionService,
      private service1: SummaryService,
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
    }

    this.uid = this.route.snapshot.params.uid;
    // tslint:disable-next-line:triple-equals Mreference
    if ( window.localStorage.getItem('title') != null && window.localStorage.getItem('title') != undefined ) {
      this.title = 'Reference Master - ' + window.localStorage.getItem('title');
    }
  }

  ngOnInit() {
    this.spinner.show();
    this.applyFilters();
  }

  ngAfterViewInit() {
  }
createForm() {
    this.frm = this.formBuilder.group({
      amount: [''],
      remark: ['', ],
      tempamount: [''],
      type: [''],
      uid: [''],
      checkbox: [''],
    });
  }


  ngOnDestroy() {
    window.localStorage.removeItem('title');
    window.localStorage.removeItem(this.dataTableId);
  }

  applyFilters() {
    //this.service.reference(this.uid).subscribe((res) => this.onSuccess(res));
    this.service.Mreference(this.uid).subscribe((res) => this.onSuccess(res));
  }

  onSuccess(res) {
    if (res.status !== undefined && res.status === 1) {
      if (res.data !== undefined && res.data !== undefined) {
        $('#DataTables_master').dataTable().fnDestroy();
        const item1 = res.data['SuperMaster'];
        const item2 = res.data['Master'];
        const item3 = res.data['Client'];
        const data: User[] = [];
        this.balance_data = res.user_transction;
        this.aList = [];

        if (item1) {
          for (const item of item1) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.creditRef = item.cr_referance;
            cData.avlcreditRef = item.avl_credit_ref;
            cData.balance = item.balance;
            cData.remark = item.remark;
            cData.pName = item.pName;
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

        if (item2) {
          for (const item of item2) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.remark = item.remark;
            cData.pName = item.pName;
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
        
        if (item3) {
          for (const item of item3) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.remark = item.remark;
            cData.pName = item.pName;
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
        this.page.end = this.page.end  ;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.loadScript();
      }
    }
    this.spinner.hide();
  }

  submitFormAdmin(){
    const data= this.frm.value;
    this.service1.plusCreditReff(data,this.uid).subscribe((res) => this.oncreditReff(res));
    console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(data));
  }
  oncreditReff(res){
    console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(res));
  }

  loadScript() {
    // tslint:disable-next-line:only-arrow-functions
    $(document).ready( function() {
      $('#DataTables_master').DataTable({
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
  getFrmData(data){
    this.uid=data.id;
  }

  setTitleOnClick(title) {
    window.localStorage.setItem('title', title);
  }

}


import {Component, OnInit, AfterViewInit, OnDestroy, Injector} from '@angular/core';
import {ActionService, SuperMasterService,SummaryService} from '../../../../_api/index';
import {AuthIdentityService,HttpService} from '../../../../_services/index';
import {BaseComponent} from '../../../../common/commonComponent';

 declare var $, swal;

interface User {
  id: string;
  name: string;
  username: string;
  pl: string;
  plBalance: string;
  balance: string;
  system_key: string;
  system_name: string;
  systemid: any;
  creditRef?: string;
  avlcreditRef?: string;
  avl_cr_flag?: string;
  exposer?: string;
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
  pl: string;
  plBalance: string;
  balance: string;
  system_key: string;
  system_name: string;
  systemid: any;
  creditRef?: string;
  avlcreditRef?: string;
  avl_cr_flag?: string;
  exposer?: string;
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


@Component({
  selector: 'app-user',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [SuperMasterService, ActionService,SummaryService]
})

export class ManageComponent extends  BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  page = { start: 1, end: 5 };
  user: any;
  aList: User[] = [];
  cItem: User;
  uid = '';
  isEmpty = false;
  isLoading = false;
  dataTableId = 'DataTables_ms';
  placeId:any;
  title = 'System User';
  createUrl = '/users/manage-system/create';
  breadcrumb: any = [{title: 'Super Master', url: '/' }, {title: 'Manage', url: '/' }];

  constructor(
      inj: Injector,
      private service: SuperMasterService,
      private service1: SummaryService,
      private service2: ActionService,
      private http:HttpService
  ) {
    super(inj);
    const auth = new AuthIdentityService();
    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
      // tslint:disable-next-line:triple-equals
      if ( this.user.role != 'ADMIN' && this.user.role != 'SA') {
        this.back();
      }
    }
  }

  ngOnInit() {
    this.spinner.show();
    this.applyFilters();
    this.createForm();
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
  }
  
  selectEventBystatus(type){
    if(Number(type)===1)
     {
      this.service.managesystem().subscribe((res) => this.onSuccess(res));
     }
     else{
      this.service.managesystem().subscribe((res) => this.onSuccessAccordingstatus(res,type));
     }
  }

  applyFilters() {
    this.service.managesystem().subscribe((res) => this.onSuccess(res));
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

  onSuccess(res) {

    if (res.status !== undefined && res.status === 1) {
      if (res.data !== undefined && res.data !== undefined) {
        $('#DataTables_ms').dataTable().fnDestroy();
        
        const data: User[] = [];

        if (res.data.length > 0) {
          const items = this.http.stringDecryption(res.data);
          this.aList = [];
          for (const item of items) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.system_name = item.system_name;
            cData.system_key = item.system_key;
            cData.systemid = item.systemid;
            cData.smCount = item.smCount;
            cData.mCount = item.mCount;
            cData.creditRef = item.cr_referance;
            cData.avlcreditRef = item.avl_credit_ref;
            cData.avl_cr_flag = item.avl_cr_flag;
            cData.exposer = item.expose;
            cData.avlBalance = item.avl_balance;
            cData.playerBalance = item.player_balance;
            cData.cCount = item.cCount;
            cData.isBlock = {
              text: item.isBlock === 1 ? 'User Unblock' : 'User Block',
              class1: item.isBlock === 1 ? 'success' : 'danger',
              class2: item.isBlock === 1 ? 'mdi-check' : 'mdi-close'
            };
            cData.isLock = {
              text: item.isLock === 1 ? 'User Bet Unlock' : 'User Bet Lock',
              class1: item.isLock === 1 ? 'success' : 'danger',
              class2: item.isLock === 1 ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off'
            };

            if(1 === item.isBlock){
              data.push(cData);
            }
          }
        } else {
          this.isEmpty = true;
        }

        this.aList = data;
        this.page.end = this.page.end + res.data.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.initDataTables('DataTables_ms');
      }
    }
    this.spinner.hide();
  }

  onSuccessAccordingstatus(res,statusId) {
    if (res.status !== undefined && res.status === 1) {
      if (res.data !== undefined && res.data !== undefined) {
        $('#DataTables_ms').dataTable().fnDestroy();
        const data: User[] = [];

        if (res.data.length > 0) {
          const items = this.http.stringDecryption(res.data);
          this.aList = [];
          for (const item of items) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.system_name = item.system_name;
            cData.system_key = item.system_key;
            cData.systemid = item.systemid;
            cData.smCount = item.smCount;
            cData.creditRef = item.cr_referance;
            cData.avlcreditRef = item.avl_credit_ref;
            cData.avl_cr_flag = item.avl_cr_flag;
            cData.exposer = item.expose;
            cData.avlBalance = item.avl_balance;
            cData.playerBalance = item.player_balance;
            cData.mCount = item.mCount;
            cData.cCount = item.cCount;
            cData.isBlock = {
              text: item.isBlock === 1 ? 'User Unblock' : 'User Block',
              class1: item.isBlock === 1 ? 'success' : 'danger',
              class2: item.isBlock === 1 ? 'mdi-check' : 'mdi-close'
            };
            cData.isLock = {
              text: item.isLock === 1 ? 'User Bet Unlock' : 'User Bet Lock',
              class1: item.isLock === 1 ? 'success' : 'danger',
              class2: item.isLock === 1 ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off'
            };

            if(Number(statusId) === item.isBlock){
              data.push(cData);
            }
            else if(Number(statusId) === 2){
              data.push(cData);
            }
            else {}
          }
        } else {
          this.isEmpty = true;
        }

        this.aList = data;
        this.page.end = this.page.end + res.data.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.initDataTables('DataTables_ms');
      }
    }
    this.spinner.hide();
  }
  submitFormAdmin(){
    const data= this.frm.value;
    this.service1.plusCreditReff(data,this.uid).subscribe((res) => this.oncreditReff(res));
   // console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(data));
  }
  oncreditReff(res){
    document.getElementById("close-settlement-admin").click();
    location.reload();
    //console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(res));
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
  getFrmData(data){
    this.uid=data.id;
  }
  setTitleOnClick(title) {
    window.localStorage.setItem('title', title);
  }
  onScroll(ev) {
    console.log("scrolled down!!", ev);
    }

}


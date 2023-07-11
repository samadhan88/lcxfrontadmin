import { Component, OnInit, AfterViewInit, OnDestroy, Injector  } from '@angular/core';
import {ActionService, MasterService,SummaryService} from '../../../../_api/index';
import {AuthIdentityService,HttpService, ScriptLoaderService} from '../../../../_services/index';
import {BaseComponent} from '../../../../common/commonComponent';
import { Validators} from '@angular/forms';

declare var $, swal;
interface User {
  id: string;
  name: string;
  username: string;
  pl: string;
  plBalance: string;
  balance: string;
  avl_balance: string;
  play_balance: string;
  pName: string;
  remark: string;
  creditRef?: string;
  avlcreditRef?: string;
  exposer?: string;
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
  avl_balance: string;
  play_balance: string;
  balance: string;
  pName: string;
  remark: string;
  creditRef?: string;
  avlcreditRef?: string;
  exposer?: string;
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
  providers: [MasterService, ActionService,SummaryService]
})
export class ManageComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {

  page = { start: 1, end: 5 };
  placeId:any;
  user: any;
  uid = '';
  aList: User[] = [];
  cItem: User;
  isEmpty = false;
  isLoading = false;
  dataTableId = 'DataTables_master';
  SettleUser: string;
  SettleType: string;
  errorSummary: string;
  isSummerySubmit: boolean = false;
  isErrorShow: boolean = false;
  userBalance:number = 0;
  isCheckBox: boolean = false;
  balance_data:any;
  title = 'Agent';
  createUrl = '/users/master/create';
  breadcrumb: any = [{title: 'Agent', url: '/' }, {title: 'Manage', url: '/' }];

  constructor(
      inj: Injector,
      private service: MasterService,
      private service1: SummaryService,
      private service2: ActionService,
      private http: HttpService,
  ) {
    super(inj);
    const auth = new AuthIdentityService();

    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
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
    window.localStorage.removeItem(this.dataTableId);
  }
  selectEventBystatus(type){
    if(Number(type)===1)
     {
      this.service.manage().subscribe((res) => this.onSuccess(res));
     }
     else{
      this.service.manage().subscribe((res) => this.onSuccessAccordingstatus(res,type));
     }
  }

  createForm() {
    this.frm = this.formBuilder.group({
      amount: ['', Validators.required],
      remark: ['', Validators.required],
      tempamount: [''],
      type: [''],
      uid: [''],
      checkbox: [''],
    });
  }

  applyFilters() {
    this.service.manage().subscribe((res) => this.onSuccess(res));
  }

  onSuccess(res) {
console.log('Inside onSuccess of master component');
    if (res.status !== undefined && res.status === 1) {
      if (res.data !== undefined && res.data !== undefined) {
        $('#DataTables_master').dataTable().fnDestroy();
        const data: User[] = [];
        this.balance_data = res.user_transction;
        console.log('Inside onSuccess of agent component value of this.balance_data:' + JSON.stringify(this.balance_data));
        if (res.data.length > 0) {
          const items = this.http.stringDecryption(res.data);
          console.log('Inside onSuccess of agent component value of items:' + JSON.stringify(items));
          this.aList = [];
          for (const item of items) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.avl_balance= item.avl_balance;
            cData.play_balance= item.player_balance;
            cData.creditRef = item.cr_referance;
            cData.avlcreditRef = item.avl_credit_ref;
            cData.remark = item.remark;
            cData.pName = item.pName;
            cData.mCount = item.mCount;
            cData.cCount = item.cCount;
            cData.exposer=item.expose;
            cData.isBlock = {
              text: item.isBlock === 1 ? 'User Unblock' : 'User Block',
              class1: item.isBlock === 1 ? 'text-success' : 'text-danger',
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
         console.log('Inside onSuccess of agent component value of this.aList:' + JSON.stringify(this.aList));
        this.page.end = this.page.end + res.data.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.initDataTables('DataTables_master');
      }
    }
    this.spinner.hide();
  }

  onSuccessAccordingstatus(res,statusId) {

    if (res.status !== undefined && res.status === 1) {
      const data= this.http.stringDecryption(res.data);
      if (data !== undefined && data !== undefined) {
        $('#DataTables_master').dataTable().fnDestroy();
        const items = data;
        const data1: User[] = [];

        if (items.length > 0) {
          this.aList = [];
          for (const item of items) {
            const cData: User = new UserObj();

            cData.id = item.id;
            cData.name = item.name;
            cData.username = item.username;
            cData.pl = item.pl;
            cData.plBalance = item.pl_balance;
            cData.balance = item.balance;
            cData.remark = item.remark;
            cData.creditRef = item.cr_referance;
            cData.avlcreditRef = item.avl_credit_ref;
            cData.pName = item.pName;
            cData.mCount = item.mCount;
            cData.cCount = item.cCount;
            cData.exposer=item.expose;
            cData.isBlock = {
              text: item.isBlock === 1 ? 'User Unblock' : 'User Block',
              class1: item.isBlock === 1 ? 'text-success' : 'text-danger',
              class2: item.isBlock === 1 ? 'mdi-check' : 'mdi-close'
            };
            cData.isLock = {
              text: item.isLock === 1 ? 'User Bet Unlock' : 'User Bet Lock',
              class1: item.isLock === 1 ? 'success' : 'danger',
              class2: item.isLock === 1 ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off'
            };

            if(Number(statusId) === item.isBlock){
              data1.push(cData);
            }
            else if(Number(statusId) === 2){
              data1.push(cData);
            }
            else {}
          }
        } else {
          this.isEmpty = true;
        }

        this.aList = data1;
        this.page.end = this.page.end + items.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.initDataTables('DataTables_master');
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
    document.getElementById("close-settlement-admin").click();
    location.reload();
    console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(res));
  }

  clearSettlement(item) {
        console.log('Inside clearSettlement of settlement component value of item is:' + JSON.stringify(item));
        this.frm.reset(); this.userBalance = 0;
        this.isErrorShow = false; this.isCheckBox = false;
        if ( item.role === 'C' ) {
          this.isCheckBox = true;
        }
    
        this.isSummerySubmit = false;
        console.log('Inside clearSettlement before popup  settlement component ');
        $('.clear-settlement-admin').modal('show');
        $('body').removeClass('modal-open');
    
        this.SettleUser = item.name;
        let amt;
        let typ;
        this.uid=item.id;
        if(item.plBalance > 0){
          typ = 'plus';
          amt= item.plBalance;
        }
        else{
          typ = 'minus';
          amt=item.plBalance;
          amt= amt * -1;
        }
        this.SettleType = typ;
        this.frm.patchValue({
          amount: amt,
          tempamount: amt,
          type: this.SettleType,
          uid: item.id
        });
    
      }
    
      submitForm() {
        if (this.frm.valid && this.isSummerySubmit === false && !this.isErrorShow ) {
          const data = this.frm.value; this.isSummerySubmit = true;
          console.log('Inside submitForm of settlement component value of data:' + JSON.stringify(data));
          var encrypted= this.http.stringEncryption(data);
       const data1= {data2:encrypted};
          this.service1.doSettlement(this.uid, data1).subscribe((res) => this.onSubmit(res));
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

  doStatusDelete(uid) {
    swal.fire({
      title: 'Are you sure to delete ?',
      // text: 'Are you sure to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'green',
      cancelButtonColor: 'red',
      confirmButtonText: 'confirm'
    }).then((result) => {
      if (result.value) {
        this.service2.doDelete(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
      }
    });
  }

  getFrmData(data){
    this.uid=data.id;
  }
  onSuccessStatusUpdate(res) {
    if (res.status === 1) {
      this.applyFilters();
    }
  }
  onScroll(ev) {
    console.log("scrolled down!!", ev);
    }
    get frmAmount() { return this.frm.get('amount'); }
    get frmRemark() { return this.frm.get('remark'); }

}


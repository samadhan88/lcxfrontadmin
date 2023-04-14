import {AfterViewInit, Component, Injector, OnDestroy, OnInit} from '@angular/core';
import {SummaryService,ActionService} from '../../_api';
import {AuthIdentityService,HttpService} from '../../_services';
import { Validators} from '@angular/forms';
import {BaseComponent} from '../../common/commonComponent';

declare var $;
// tslint:disable-next-line:class-name
interface userData {
  id: string;
  pid: string;
  name: string;
  role: string;
  pl: string;
}

// tslint:disable-next-line:class-name
class userDataObj implements userData {
  id: string;
  pid: string;
  name: string;
  role: string;
  pl: string;
}

declare var $;

@Component({
  selector: 'app-home',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [SummaryService,ActionService]
})

export class SystemSettlementComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
  page = { start: 1, end: 5 };
  title = 'White Label - Banking';
  breadcrumb: any = [{title: 'Settlement', url: '/' }];
  uid = '';
  user: any;
  aListTotal: any;
  newTotalList:any;
  aList: userData[] = [];
  aList1Total: any;
  aList1: userData[] = [];
  cItem: userData;
  isEmpty = false;
  systembankingDetails:any=[];
  isLoading = false;
  cUserName: string;
  pUserId: string;
  SettleUser: string;
  SettleType: string;
  errorSummary: string;
  userBalance:string;
  isSummerySubmit: boolean = false;
  isBack: boolean = false;
  isCanSettle: boolean = false;
  isCheckBox: boolean = false;
  isErrorShow: boolean = false;

  // tslint:disable-next-line:max-line-length
  constructor(
      inj: Injector,
      private service: SummaryService,
      private service1: ActionService,
      private http: HttpService,
  ) {
    super(inj);
    this.uid = this.activatedRoute.snapshot.params.uid;

    const auth = new AuthIdentityService();
    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
    }

  }

  ngOnInit() {
    this.spinner.show();
    this.createForm();
    //this.applyFilters();
    this.bnkingdata();
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
  }

  applyFilters() {
    this.service.systemPlusUsers(this.uid).subscribe((res) => this.onSuccessPlus(res));
    this.service.systemMinusUsers(this.uid).subscribe((res) => this.onSuccessMinus(res));
  }

  onSuccessPlus(res) {
    if (res.status !== undefined && res.status === 1) {
      if (res.data !== undefined && res.data !== undefined) {
        $('#ScrollVerticalPlus').dataTable().fnDestroy();
        
        this.aListTotal = this.http.stringDecryption(res.totalData);
        this.newTotalList= this.http.stringDecryption(res.newtotalData);
        const data: userData[] = [];
        if (res.data.length > 0) {
          const items = this.http.stringDecryption(res.data);
          this.aList = [];
          for (const item of items) {
            const cData: userData = new userDataObj();
            cData.id = item.uid;
            cData.pid = item.pid;
            cData.name = item.name;
            cData.role = item.role;
            cData.pl = item.pl;
            data.push(cData);
          }
        } else {
          this.isEmpty = true;
        }

        this.aList = data;
        this.page.end = this.page.end + res.data.length - 1;
        this.loadScript();
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
      }
    }
    this.spinner.hide();
  }

  onSuccessMinus(res) {
    if (res.status !== undefined && res.status === 1) {
      $('#ScrollVerticalMinus').dataTable().fnDestroy();
      if (res.cUserData !== undefined) {
        const data=this.http.stringDecryption(res.cUserData);
        this.cUserName = data.cUserName;
        this.pUserId =  data.pid;
        this.isBack =  data.isBack;
        this.isCanSettle = data.isCanSettle;
      }

      if (res.data !== undefined ) {
        this.aList1Total = this.http.stringDecryption(res.totalData);
        const data: userData[] = [];
        if (res.data.length > 0) {
          const items = this.http.stringDecryption(res.data);
          this.aList1 = [];
          for (const item of items) {
            const cData: userData = new userDataObj();
            cData.id = item.uid;
            cData.name = item.name;
            cData.role = item.role;
            cData.pl = item.pl;
            data.push(cData);
          }
        } else {
          this.isEmpty = true;
        }

        this.aList1 = data;
        this.page.end = this.page.end + res.data.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.loadScript();
      }
    }
  }

  bnkingdata() {
  
    this.service.systembankingDetails().subscribe((res) => this.onSuccessBanking(res));
  }
  
  onSuccessBanking(res) { 
  
  
    // alert("hello")
    this.systembankingDetails = res.data;
    this.userBalance= res.user_balance;
   console.log('Inside onSuccessBanking value of this.bankingDetails:' + JSON.stringify(this.systembankingDetails));
   this.spinner.hide();
  }

  goToUserSummary(usr) {
    this.service.systemPlusUsers(usr.id).subscribe((res) => this.onSuccessPlus(res));
    this.service.systemMinusUsers(usr.id).subscribe((res) => this.onSuccessMinus(res));
  }

  goToUserSummaryBack(pid) {
    this.service.systemPlusUsers(pid).subscribe((res) => this.onSuccessPlus(res));
    this.service.systemMinusUsers(pid).subscribe((res) => this.onSuccessMinus(res));
  }

  clearSettlement(item, typ) {
    this.frm.reset(); //this.userBalance = 0;
    this.isErrorShow = false; this.isCheckBox = false;
    if ( item.role === 'C' ) {
      this.isCheckBox = true;
    }

    this.isSummerySubmit = false;

    $('.clear-settlement').modal('show');
    $('body').removeClass('modal-open');

    this.SettleUser = item.name;
    this.SettleType = typ;

    this.frm.patchValue({
      amount: item.pl,
      tempamount: item.pl,
      type: typ,
      uid: item.id
    });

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
    this.frm2 = this.formBuilder.group({
      amount: ['', Validators.required],
      remark: ['', Validators.required],
      tempamount: [''],
      type: [''],
      uid: [''],
      checkbox: [''],
    });
    this.frm3 = this.formBuilder.group({
      amount: ['', Validators.required],
      remark: ['', Validators.required],
      tempamount: [''],
      type: [''],
      uid: [''],
      checkbox: [''],
    });
  }

  submitForm() {
    if (this.frm.valid && this.isSummerySubmit === false && !this.isErrorShow ) {
      const data = this.frm.value; this.isSummerySubmit = true;
      this.service.doSystemSettlement(this.uid, data).subscribe((res) => this.onSubmit(res));
    }
  }

  submitFormAdmin(){
    const data= this.frm.value;
    this.service.plusCreditReff(data,this.uid).subscribe((res) => this.oncreditReff(res));
    console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(data));
  }
  oncreditReff(res){
    console.log('Inside submitFormAdmin value of data is:' + JSON.stringify(res));
    document.getElementById("close-settlement-admin").click();
    location.reload();
  }

  /*submitFormDeposit() {
     const data=this.frm2.value;
    this.service.depositBalance(data).subscribe((res) => this.onSuccess(res));
  }
  submitFormWithdraw() {
    const data=this.frm3.value;
    this.service1.withdrawalBalance(data).subscribe((res) => this.onSuccess(res));
  }*/

  onSubmit(res) {
    if (res.status === 1) {
      document.getElementById('close-settlement').click();
      this.applyFilters();
    } else {
      this.isErrorShow = true;
      this.errorSummary = res.error.message;
    }
  }
  getFrmData(data){
    this.uid=data.id;
  }
  settlement(val) {
    // debugger;
    const tt: any = this.frm.get('tempamount');
    if (val.value !== '') {
      // tslint:disable-next-line:radix
      //this.userBalance = parseInt(tt.value) - parseInt(val.value);
    } else {
      // tslint:disable-next-line:radix
     // this.userBalance = parseInt(tt.value);
    }
    //if ( this.userBalance < 0 ) { this.isErrorShow = true; } else { this.isErrorShow = false; }

  }

  loadScript() {
    // tslint:disable-next-line:only-arrow-functions
    $(document).ready( function() {
      $('#ScrollVerticalPlus, #ScrollVerticalMinus').DataTable({
        "scrollX": true,
        "destroy": true,
        "retrieve": true,
        "stateSave": true,
        "paging": false
      }); // Complex headers with column visibility Datatable
    });

  }

  get frmAmount() { return this.frm.get('amount'); }
  get frmRemark() { return this.frm.get('remark'); }

}

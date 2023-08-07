import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {HistoryService} from '../../../_api';
import {ScriptLoaderService} from '../../../_services';
import {ActivatedRoute} from '@angular/router';
import {NgxSpinnerService} from 'ngx-spinner';
import { HttpService } from '../../../_services';

declare var $;
// tslint:disable-next-line:class-name
interface listData {
  id: object;
  description: string;
  client: string;
  price: string;
  rate: string;
  stake: string;
  pl: string;
  ip: string;
  master: string;
  time: string;
  bType: string;
  result: string;
}

// tslint:disable-next-line:class-name
class listDataObj implements listData {
  id: object;
  description: string;
  client: string;
  price: string;
  rate: string;
  stake: string;
  pl: string;
  ip: string;
  master: string;
  time: string;
  bType: string;
  result: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css'],
  providers: [HistoryService]
})

export class MarketBetComponent implements OnInit, AfterViewInit, OnDestroy {

  title = 'Market Bet';
  breadcrumb: any = [{title: 'Market Bet', url: '/' }];

  page = { start: 1, end: 5 };

  uid = '';
  mtype: string;
  mid: string;
  aList: listData[] = [];
  cItem: listData;
  isEmpty = false;
  isLoading = false;
  dataTableId = 'DataTables_market_bet';

  constructor(
      private service: HistoryService,
      private loadJs: ScriptLoaderService,
      private route: ActivatedRoute,
      private http: HttpService,
      private spinner: NgxSpinnerService
  ) {
    this.mid = this.route.snapshot.params.mid;
    this.uid = this.route.snapshot.params.uid;
    this.mtype= this.route.snapshot.params.mtype;
    console.log('Inside constructor of market bet component value this.mtype:' + JSON.stringify(this.route.snapshot.params));
    // tslint:disable-next-line:triple-equals
    if ( window.localStorage.getItem('title') != null && window.localStorage.getItem('title') != undefined ) {
      this.title = 'Market Bet List for ' + window.localStorage.getItem('title');
    }
  }

  ngOnInit() {
    this.spinner.show();
    this.applyFilters();
  }

  ngOnDestroy() {
    window.localStorage.removeItem('title');
    window.localStorage.removeItem(this.dataTableId);
  }

  ngAfterViewInit() {
  }

  getLastChar(id: any) {
    return id.substr(id.length - 6); // => "1"
  }

  applyFilters() {
    const data = { mid: this.mid,mtype:this.mtype, uid:this.uid};
    var encrypted= this.http.stringEncryption(data);
   const data1= {data2:encrypted};
 console.log('Inside applyFilters of market bet component value of data:' + JSON.stringify(data));
    this.service.marketBets(data1).subscribe((res) => this.onSuccess(res));
  }

  onSuccess(res) {
    if (res.status !== undefined && res.status === 1) {
      if (res.data !== undefined && res.data !== undefined) {
        $('#DataTables_market_bet').dataTable().fnDestroy();
        const data1= this.http.stringDecryption(res.data); 
        const items = data1.list;
        const data: listData[] = [];

        if ( data1.count > 0) {
          this.aList = [];
          for (const item of items) {
            const cData: listData = new listDataObj();

            cData.id = this.getLastChar(item._id.$oid);
            cData.description = item.description;
            cData.client = item.client;
            cData.price = item.price;
            cData.rate = item.rate;
            cData.stake = item.size;
            if ( item.mType === 'match_odd' || item.mType === 'bookmaker' || item.mType === 'fancy3' ) {
              cData.rate = '-';
            } else {
              cData.rate = item.rate;
            }
            cData.stake = item.size;
            // if ( item.bType === 'back' || item.bType === 'yes') {
            //   cData.pl = item.win;
            // } else {
            //   cData.pl = item.loss;
            // }
            cData.ip = item.ip_address;
            cData.master = item.master;
            cData.time = item.created_on;
            cData.bType = item.bType;
            cData.result = item.result;
            if ( item.result === 'WIN') {
              cData.pl = item.win;
            } else {
              cData.pl = item.loss;
            }

            if ( item.mType === 'casino' ) {
              cData.pl = '-';
            }

            data.push(cData);
          }
        } else {
          this.isEmpty = true;
        }

        this.aList = data;
        this.page.end = this.page.end + items.length - 1;
        // this.loadJs.load('script' , 'assets/js/datatables.init.js');
        this.loadScript();
      }
    }
    this.spinner.hide();
  }

  loadScript() {
    // tslint:disable-next-line:only-arrow-functions
    $(document).ready( function() {
      $('#DataTables_market_bet').DataTable({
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
}

import { Component, ChangeDetectionStrategy, inject, ElementRef, ViewChild, AfterViewInit, effect, OnDestroy, computed } from '@angular/core';
import { ItamService } from '../../services/itam.service';
import * as d3 from 'd3';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center mb-4">
        <div>
           <h1 class="text-2xl font-bold text-gray-800">IT Asset Management Dashboard</h1>
           <p class="text-sm text-gray-500">Ecowas CCJ IT Asset Management Overview</p>
        </div>
        <div class="flex items-center space-x-2">
            <span class="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold flex items-center">
                <span class="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                System Active
            </span>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
           <div>
             <p class="text-sm text-gray-500 font-medium">Total Assets</p>
             <h3 class="text-3xl font-bold text-[#6366f1]">{{ itam.totalAssets() }}</h3>
             <p class="text-xs text-gray-400 mt-1">+{{ itam.totalAssets() > 0 ? '12' : '0' }} this month</p>
           </div>
           <div class="w-12 h-12 bg-[#e0e7ff] rounded-full flex items-center justify-center text-[#6366f1]">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
           </div>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
           <div>
             <p class="text-sm text-gray-500 font-medium">Assigned Assets</p>
             <h3 class="text-3xl font-bold text-[#10b981]">{{ itam.assignedAssets() }}</h3>
             <p class="text-xs text-gray-400 mt-1">{{ utilization() }}% utilization</p>
           </div>
           <div class="w-12 h-12 bg-[#d1fae5] rounded-full flex items-center justify-center text-[#10b981]">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
           </div>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
           <div>
             <p class="text-sm text-gray-500 font-medium">Available Assets</p>
             <h3 class="text-3xl font-bold text-[#f59e0b]">{{ itam.availableAssets() }}</h3>
             <p class="text-xs text-gray-400 mt-1">Ready for assignment</p>
           </div>
           <div class="w-12 h-12 bg-[#fef3c7] rounded-full flex items-center justify-center text-[#f59e0b]">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
           </div>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
           <div>
             <p class="text-sm text-gray-500 font-medium">Asset Categories</p>
             <h3 class="text-3xl font-bold text-[#d946ef]">{{ itam.assetTypesCount() }}</h3>
             <p class="text-xs text-gray-400 mt-1">Different types</p>
           </div>
           <div class="w-12 h-12 bg-[#fce7f3] rounded-full flex items-center justify-center text-[#d946ef]">
             <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
           </div>
        </div>
      </div>

      <!-- Quick Category Count -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-3">
           <span class="text-green-500"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg></span>
           <div><p class="text-xs text-gray-500 uppercase">Laptops</p><p class="text-lg font-bold">{{ itam.laptopsCount() }}</p></div>
        </div>
        <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-3">
           <span class="text-purple-500"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg></span>
           <div><p class="text-xs text-gray-500 uppercase">Desktops</p><p class="text-lg font-bold">{{ itam.desktopsCount() }}</p></div>
        </div>
        <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-3">
           <span class="text-indigo-500"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"></path></svg></span>
           <div><p class="text-xs text-gray-500 uppercase">Monitors</p><p class="text-lg font-bold">{{ itam.monitorsCount() }}</p></div>
        </div>
         <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-3">
           <span class="text-yellow-500"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg></span>
           <div><p class="text-xs text-gray-500 uppercase">Printers</p><p class="text-lg font-bold">{{ itam.printersCount() }}</p></div>
        </div>
         <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-3">
           <span class="text-pink-500"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg></span>
           <div><p class="text-xs text-gray-500 uppercase">Mobile</p><p class="text-lg font-bold">{{ itam.mobileCount() }}</p></div>
        </div>
      </div>

      <!-- Charts Section -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Distribution Chart -->
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
           <h3 class="text-lg font-bold text-gray-800 mb-6">Asset Distribution by Type</h3>
           <div class="flex flex-col items-center justify-center h-64 relative" #donutChart>
              <!-- D3 Chart will be injected here -->
           </div>
           <div class="flex justify-center space-x-4 mt-4 text-xs">
              <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-[#10b981] mr-1"></span> Laptops</div>
              <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-[#6366f1] mr-1"></span> Desktops</div>
              <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-[#a855f7] mr-1"></span> Monitors</div>
              <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-[#f59e0b] mr-1"></span> Printers</div>
              <div class="flex items-center"><span class="w-3 h-3 rounded-full bg-[#ec4899] mr-1"></span> Mobile</div>
           </div>
        </div>

        <!-- Activity Chart -->
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
           <h3 class="text-lg font-bold text-gray-800 mb-6">Monthly Asset Activity</h3>
           <div class="h-64 w-full" #barChart>
             <!-- D3 Bar Chart -->
           </div>
            <div class="flex justify-center space-x-4 mt-4 text-xs">
              <div class="flex items-center"><span class="w-3 h-3 bg-[#10b981] mr-1"></span> Registered</div>
              <div class="flex items-center"><span class="w-3 h-3 bg-[#6366f1] mr-1"></span> Assigned</div>
           </div>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements AfterViewInit, OnDestroy {
  itam = inject(ItamService);
  
  @ViewChild('donutChart') donutChartRef!: ElementRef;
  @ViewChild('barChart') barChartRef!: ElementRef;

  resizeObserver: ResizeObserver | null = null;

  utilization = computed(() => {
    const total = this.itam.totalAssets();
    if (total === 0) return '0.0';
    return ((this.itam.assignedAssets() / total) * 100).toFixed(1);
  });

  constructor() {
    effect(() => {
        // Dependencies to trigger re-draw
        this.itam.assets(); 
        this.renderCharts();
    });
  }

  ngAfterViewInit() {
    this.renderCharts();
    this.resizeObserver = new ResizeObserver(() => {
        this.renderCharts();
    });
    if (this.donutChartRef) {
        this.resizeObserver.observe(this.donutChartRef.nativeElement);
    }
  }

  ngOnDestroy() {
    if (this.resizeObserver) {
        this.resizeObserver.disconnect();
    }
  }

  renderCharts() {
      if (!this.donutChartRef || !this.barChartRef) return;
      this.drawDonutChart();
      this.drawBarChart();
  }

  drawDonutChart() {
    const element = this.donutChartRef.nativeElement;
    d3.select(element).selectAll('*').remove();
    
    const width = element.clientWidth || 300;
    const height = 250;
    const radius = Math.min(width, height) / 2;

    const svg = d3.select(element)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const data = {
        Laptops: this.itam.laptopsCount(),
        Desktops: this.itam.desktopsCount(),
        Monitors: this.itam.monitorsCount(),
        Printers: this.itam.printersCount(),
        Mobile: this.itam.mobileCount()
    };
    
    // Only keep non-zero
    const filteredData = Object.entries(data).filter(([k,v]) => v > 0);
    const colorMap: any = {
        'Laptops': '#10b981',
        'Desktops': '#6366f1',
        'Monitors': '#a855f7',
        'Printers': '#f59e0b',
        'Mobile': '#ec4899'
    };

    if (filteredData.length === 0) {
        svg.append('text').text('No Data').attr('text-anchor', 'middle').attr('dy', '0.35em').style('fill', '#999');
        return;
    }

    const pieGen = d3.pie<[string, number]>().value(d => d[1]).sort(null);
    const data_ready = pieGen(filteredData as any);

    const arcGen = d3.arc<any>()
      .innerRadius(radius * 0.5)
      .outerRadius(radius * 0.8);

    svg.selectAll('allSlices')
      .data(data_ready)
      .enter()
      .append('path')
      .attr('d', arcGen as any)
      .attr('fill', d => colorMap[d.data[0]])
      .attr('stroke', 'white')
      .style('stroke-width', '2px')
      .style('opacity', 0.9);

    // Labels
    svg.selectAll('allLabels')
      .data(data_ready)
      .enter()
      .append('text')
      .text(d => `${d.data[0]}: ${Math.round((d.data[1] / this.itam.totalAssets())*100)}%`)
      .attr('transform', (d: any) => `translate(${arcGen.centroid(d)})`)
      .style('text-anchor', 'middle')
      .style('font-size', '10px')
      .style('fill', '#fff')
      .style('pointer-events', 'none');
  }

  drawBarChart() {
      const element = this.barChartRef.nativeElement;
      d3.select(element).selectAll('*').remove();

      const margin = {top: 10, right: 10, bottom: 20, left: 30};
      const width = (element.clientWidth || 400) - margin.left - margin.right;
      const height = 250 - margin.top - margin.bottom;

      const svg = d3.select(element)
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      const groups = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
      const subgroups = ['Registered', 'Assigned'];
      
      const data = [
          { group: 'Jan', Registered: 12, Assigned: 10 },
          { group: 'Feb', Registered: 15, Assigned: 13 },
          { group: 'Mar', Registered: 8, Assigned: 7 },
          { group: 'Apr', Registered: 20, Assigned: 18 },
          { group: 'May', Registered: 18, Assigned: 15 },
          { group: 'Jun', Registered: 25, Assigned: 22 },
      ];

      const x = d3.scaleBand().domain(groups).range([0, width]).padding(0.2);
      const y = d3.scaleLinear().domain([0, 30]).range([height, 0]);
      
      const xSubgroup = d3.scaleBand().domain(subgroups).range([0, x.bandwidth()]).padding(0.05);
      const color = d3.scaleOrdinal().domain(subgroups).range(['#10b981', '#6366f1']);

      // X Axis
      svg.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x).tickSize(0))
        .select('.domain').remove();

      // Y Axis (Grid lines)
      const yAxis = d3.axisLeft(y).ticks(5).tickSize(-width);
      const gy = svg.append('g').call(yAxis);
      gy.select('.domain').remove();
      gy.selectAll('.tick line').attr('stroke', '#f3f4f6').attr('stroke-dasharray', '2,2');
      gy.selectAll('.tick text').attr('fill', '#9ca3af');

      // Bars
      svg.append('g')
        .selectAll('g')
        .data(data)
        .enter()
        .append('g')
        .attr('transform', d => `translate(${x(d.group)},0)`)
        .selectAll('rect')
        .data(d => subgroups.map(key => ({key, value: (d as any)[key]})))
        .enter()
        .append('rect')
        .attr('x', d => xSubgroup(d.key)!)
        .attr('y', d => y(d.value))
        .attr('width', xSubgroup.bandwidth())
        .attr('height', d => height - y(d.value))
        .attr('fill', d => color(d.key) as string)
        .attr('rx', 2);
  }
}
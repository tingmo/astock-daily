(function(){
  var raw = document.getElementById('page-data');
  if(!raw || typeof echarts === 'undefined') return;
  var D = JSON.parse(raw.textContent);
  var UP='#d93a1f', DOWN='#0f9d58', MUTED='#6b7280', LINE='#e7e9ee', ACCENT='#2f5bd7';
  var charts = [];
  function mk(id, opt){
    var el = document.getElementById(id);
    if(!el) return;
    var c = echarts.init(el, null, {renderer:'canvas'});
    c.setOption(opt); charts.push(c);
  }
  window.addEventListener('resize', function(){ charts.forEach(function(c){ c.resize(); }); });

  var baseText = {fontFamily:'-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'};
  var axisCommon = {
    axisLine:{lineStyle:{color:LINE}},
    axisTick:{show:false},
    axisLabel:{color:MUTED, fontSize:11, ...baseText},
    splitLine:{lineStyle:{color:'#f0f2f6'}}
  };

  // 1) 指数走势
  if(D.indexSeries && D.indexSeries.length){
    var palette = ['#2f5bd7','#d93a1f','#0f9d58','#b25d00','#7b3fb5','#0e8f9e','#5b6478','#c2185b'];
    var dates = D.indexSeries[0].values.map(function(x){ return x[0]; });
    mk('chart-index', {
      tooltip:{trigger:'axis', valueFormatter:function(v){ return v==null?'—':Number(v).toFixed(2); }},
      legend:{top:0, type:'scroll', textStyle:{color:MUTED, fontSize:11}, itemWidth:14, itemHeight:8},
      grid:{left:46, right:16, top:44, bottom:34},
      xAxis:Object.assign({type:'category', data:dates, boundaryGap:false,
        axisLabel:{color:MUTED, fontSize:10, hideOverlap:true}}, {axisLine:{lineStyle:{color:LINE}}, axisTick:{show:false}}),
      yAxis:Object.assign({type:'value', scale:true, axisLabel:{color:MUTED,fontSize:11, formatter:function(v){return Math.round(v);}}}, {splitLine:{lineStyle:{color:'#f0f2f6'}}, axisLine:{show:false}, axisTick:{show:false}}),
      series:D.indexSeries.map(function(s,i){
        return {name:s.name, type:'line', data:s.values.map(function(x){return x[1];}),
          showSymbol:false, smooth:true, lineStyle:{width:1.8, color:palette[i%palette.length]},
          itemStyle:{color:palette[i%palette.length]}, emphasis:{focus:'series'}};
      })
    });
  }

  // 2) 行业涨跌（双向条）
  if(D.sectorBar && (D.sectorBar.up.length || D.sectorBar.down.length)){
    var names = D.sectorBar.up.map(function(x){return x[0];}).reverse()
      .concat(D.sectorBar.down.map(function(x){return x[0];}));
    var vals = D.sectorBar.up.map(function(x){return x[1];}).reverse()
      .concat(D.sectorBar.down.map(function(x){return x[1];}));
    mk('chart-sector', {
      tooltip:{trigger:'axis', axisPointer:{type:'shadow'}, valueFormatter:function(v){return Number(v).toFixed(2)+'%';}},
      grid:{left:96, right:34, top:10, bottom:18},
      xAxis:Object.assign({type:'value', axisLabel:{color:MUTED,fontSize:10, formatter:'{value}%'}}, {splitLine:{lineStyle:{color:'#f0f2f6'}}, axisLine:{show:false}, axisTick:{show:false}}),
      yAxis:Object.assign({type:'category', data:names, axisLabel:{color:'#3b4252', fontSize:11},
        axisLine:{lineStyle:{color:LINE}}, axisTick:{show:false}}, {}),
      series:[{type:'bar', data:vals.map(function(v){ return {value:v, itemStyle:{color: v>=0?UP:DOWN, borderRadius: v>=0?[0,3,3,0]:[3,0,0,3]}}; }),
        barWidth:'62%', label:{show:true, position:'right', color:MUTED, fontSize:10,
          formatter:function(p){ return (p.value>=0?'+':'')+Number(p.value).toFixed(1)+'%'; }}}]
    });
  }

  // 3) 自选股 今日 vs 20日
  if(D.stocks && D.stocks.length){
    var cats = D.stocks.map(function(s){return s.name;});
    mk('chart-stocks', {
      tooltip:{trigger:'axis', valueFormatter:function(v){return Number(v).toFixed(2)+'%';}},
      legend:{top:0, textStyle:{color:MUTED,fontSize:11}, itemWidth:14, itemHeight:8},
      grid:{left:44, right:16, top:36, bottom:54},
      xAxis:Object.assign({type:'category', data:cats,
        axisLabel:{color:MUTED,fontSize:10, interval:0, rotate:32},
        axisLine:{lineStyle:{color:LINE}}, axisTick:{show:false}}),
      yAxis:Object.assign({type:'value', axisLabel:{color:MUTED,fontSize:10, formatter:'{value}%'},
        splitLine:{lineStyle:{color:'#f0f2f6'}}, axisLine:{show:false}, axisTick:{show:false}}),
      series:[
        {name:'今日涨跌', type:'bar', barWidth:'44%', itemStyle:{borderRadius:[3,3,0,0]},
          data:D.stocks.map(function(s){ return {value:s.chg, itemStyle:{color: s.chg>=0?UP:DOWN}}; })},
        {name:'20日涨跌', type:'line', symbolSize:6, itemStyle:{color:ACCENT}, lineStyle:{width:2, color:ACCENT},
          data:D.stocks.map(function(s){ return s.chg20; })}
      ]
    });
  }

  // 4) 情绪/涨停趋势
  if(D.history && D.history.length > 1){
    mk('chart-history', {
      tooltip:{trigger:'axis'},
      legend:{top:0, textStyle:{color:MUTED,fontSize:11}, itemWidth:14, itemHeight:8},
      grid:{left:44, right:46, top:36, bottom:30},
      xAxis:Object.assign({type:'category', data:D.history.map(function(h){return h.date.slice(5);}),
        axisLine:{lineStyle:{color:LINE}}, axisTick:{show:false}}, {axisLabel:{color:MUTED,fontSize:11}}),
      yAxis:[
        Object.assign({type:'value', name:'家数', nameTextStyle:{color:MUTED,fontSize:11},
          axisLabel:{color:MUTED,fontSize:11}, splitLine:{lineStyle:{color:'#f0f2f6'}}, axisLine:{show:false}, axisTick:{show:false}}),
        Object.assign({type:'value', name:'情绪', min:0, max:100, nameTextStyle:{color:MUTED,fontSize:11},
          axisLabel:{color:MUTED,fontSize:11}, splitLine:{show:false}, axisLine:{show:false}, axisTick:{show:false}})
      ],
      series:[
        {name:'涨停', type:'bar', barWidth:'34%', itemStyle:{color:'#f0a3a3', borderRadius:[3,3,0,0]},
          data:D.history.map(function(h){return h.zt;})},
        {name:'跌停', type:'bar', barWidth:'34%', itemStyle:{color:'#9fd8bf', borderRadius:[3,3,0,0]},
          data:D.history.map(function(h){return h.dt;})},
        {name:'情绪读数', type:'line', yAxisIndex:1, smooth:true, symbolSize:6,
          itemStyle:{color:ACCENT}, lineStyle:{width:2.4, color:ACCENT},
          data:D.history.map(function(h){return h.score;})}
      ]
    });
  } else if(D.emotionGauge){
    mk('chart-emotion', {
      series:[{
        type:'gauge', min:0, max:100, startAngle:210, endAngle:-30, radius:'92%', center:['50%','58%'],
        progress:{show:true, width:14, itemStyle:{color: D.emotionGauge.score>=50?UP:DOWN}},
        axisLine:{lineStyle:{width:14, color:[[1,'#eef0f4']]}},
        pointer:{show:false}, axisTick:{show:false}, splitLine:{show:false},
        axisLabel:{show:false}, anchor:{show:false},
        title:{offsetCenter:[0,'68%'], color:MUTED, fontSize:12},
        detail:{valueAnimation:true, offsetCenter:[0,'-4%'], fontSize:34, fontWeight:700,
          color: D.emotionGauge.score>=50?UP:DOWN, formatter:'{value}'},
        data:[{value: D.emotionGauge.score, name: D.emotionGauge.label}]
      }]
    });
  }
})();
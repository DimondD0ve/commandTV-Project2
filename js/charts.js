
// Brand colours for charts
const purple = "#3B118D";
const pink = "#B21665";

const chartColours = [
    "#3B118D",
    "#B21665",
    "#7953B6",
    "#D476A6",
    "#A48AD4",
    "#E6B4CF"
];


// Create an SVG chart container
function createSVG(selector, width, height) {

    d3.select(selector)
        .selectAll("*")
        .remove();

    return d3.select(selector)
        .append("svg")
        .attr("viewBox", `0 0 ${width} ${height}`);

}


// Display a message when no data matches
function showEmpty(svg, width, height) {

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height / 2)
        .attr("text-anchor", "middle")
        .text("No matching data");

}


// CHART 1: Horizontal Bar Chart
function drawBarChart(data) {

    const width = 600;
    const height = 320;

    const margin = {
        top: 20,
        right: 65,
        bottom: 50,
        left: 130
    };

    const svg = createSVG("#bar-chart", width, height);

    if (!data.length) {
        showEmpty(svg, width, height);
        return;
    }

    // Sort channels and select the top five
    const top = [...data]
        .sort((a, b) => b.subscribers - a.subscribers)
        .slice(0, 5);

    // X scale
    const x = d3.scaleLinear()
        .domain([0, d3.max(top, d => d.subscribers) || 1])
        .nice()
        .range([margin.left, width - margin.right]);

    // Y scale
    const y = d3.scaleBand()
        .domain(top.map(d => d.channel))
        .range([margin.top, height - margin.bottom])
        .padding(0.3);

    // Draw bars
    svg.selectAll("rect")
        .data(top)
        .join("rect")
        .attr("x", margin.left)
        .attr("y", d => y(d.channel))
        .attr("width", d => x(d.subscribers) - margin.left)
        .attr("height", y.bandwidth())
        .attr("fill", purple)
        .append("title")
        .text(d =>
            `${d.channel}: ${formatNumber(d.subscribers)} subscribers`
        );

    // X axis
    svg.append("g")
        .attr("transform",
            `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x)
            .ticks(5)
            .tickFormat(d3.format(".2s")));

    // Y axis
    svg.append("g")
        .attr("transform",
            `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y));

    // Axis label
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 8)
        .attr("text-anchor", "middle")
        .text("Subscribers");

}


// CHART 2: Donut Chart
function drawDonutChart(data) {

    const width = 600;
    const height = Math.max(320, d3.rollups(data,v=>v.length,d=>d.category).length * 25 + 60);
    const radius = 120;

    const svg = createSVG("#donut-chart", width, height);

    if (!data.length) {
        showEmpty(svg, width, height);
        return;
    }

    // Group channels by category
    const categories = d3.rollups(
        data,
        v => v.length,
        d => d.category
    );

    const colour = d3.scaleOrdinal()
        .domain([...new Set(allData.map(d => d.category))].sort())
        .range(chartColours);

    const pie = d3.pie()
        .value(d => d[1])
        .sort(null);

    const arc = d3.arc()
        .innerRadius(65)
        .outerRadius(radius);

    const chart = svg.append("g")
        .attr("transform", `translate(170,${height/2})`);

    chart.selectAll("path")
        .data(pie(categories))
        .join("path")
        .attr("d", arc)
        .attr("fill", d => colour(d.data[0]))
        .attr("stroke", "white")
        .attr("stroke-width", 2)
        .append("title")
        .text(d => `${d.data[0]}: ${d.data[1]} channels`);

    // Display total in the centre
    chart.append("text")
        .attr("text-anchor", "middle")
        .attr("font-size", 28)
        .attr("font-weight", "bold")
        .text(data.length);

    chart.append("text")
        .attr("text-anchor", "middle")
        .attr("y", 22)
        .text("Channels");

    // Create legend
    const legend = svg.selectAll(".legend")
        .data(categories)
        .join("g")
        .attr("class", "legend")
        .attr("transform",
            (d, i) => `translate(330, ${40 + i * 25})`);

    legend.append("rect")
        .attr("width", 15)
        .attr("height", 15)
        .attr("fill", d => colour(d[0]));

    legend.append("text")
        .attr("x", 23)
        .attr("y", 12)
        .text(d => `${d[0]} (${d[1]})`);

}


// CHART 3: Countries Bar Chart
function drawCountryChart(data) {

    const width = 600;
    const height = 320;

    const margin = {
        top: 25,
        right: 25,
        bottom: 100,
        left: 55
    };

    const svg = createSVG("#country-chart", width, height);

    if (!data.length) {
        showEmpty(svg, width, height);
        return;
    }

    const countries = d3.rollups(
        data,
        v => v.length,
        d => d.country
    ).sort((a, b) => b[1] - a[1])
     .slice(0, 6);

    const x = d3.scaleBand()
        .domain(countries.map(d => d[0]))
        .range([margin.left, width - margin.right])
        .padding(0.3);

    const y = d3.scaleLinear()
        .domain([0, d3.max(countries, d => d[1])])
        .nice()
        .range([height - margin.bottom, margin.top]);

    // Draw country bars
    svg.selectAll("rect")
        .data(countries)
        .join("rect")
        .attr("x", d => x(d[0]))
        .attr("y", d => y(d[1]))
        .attr("width", x.bandwidth())
        .attr("height",
            d => height - margin.bottom - y(d[1]))
        .attr("fill", pink)
        .append("title")
        .text(d => `${d[0]}: ${d[1]} channels`);

    // X axis
    svg.append("g")
        .attr("transform",
            `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "rotate(-35)")
        .style("text-anchor", "end");

    // Y axis
    svg.append("g")
        .attr("transform",
            `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y)
            .ticks(5)
            .tickFormat(d3.format("d")));

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -110)
        .attr("y", 15)
        .attr("text-anchor", "middle")
        .text("Number of Channels");

}


// CHART 4: Scatter Plot
function drawScatterChart(data) {

    const width = 600;
    const height = 320;

    const margin = {
        top: 20,
        right: 30,
        bottom: 55,
        left: 75
    };

    const svg = createSVG("#scatter-chart", width, height);

    if (!data.length) {
        showEmpty(svg, width, height);
        return;
    }

    const x = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.subscribers) || 1])
        .nice()
        .range([margin.left, width - margin.right]);

    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.views) || 1])
        .nice()
        .range([height - margin.bottom, margin.top]);

    // Draw data points
    svg.selectAll("circle")
        .data(data)
        .join("circle")
        .attr("cx", d => x(d.subscribers))
        .attr("cy", d => y(d.views))
        .attr("r", 6)
        .attr("fill", purple)
        .attr("opacity", 0.75)
        .append("title")
        .text(d =>
            `${d.channel}\nSubscribers: ${formatNumber(d.subscribers)}\nViews: ${formatNumber(d.views)}`
        );

    // X axis
    svg.append("g")
        .attr("transform",
            `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x)
            .ticks(5)
            .tickFormat(d3.format(".2s")));

    // Y axis
    svg.append("g")
        .attr("transform",
            `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y)
            .ticks(5)
            .tickFormat(d3.format(".2s")));

    // X axis label
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 10)
        .attr("text-anchor", "middle")
        .text("Subscribers");

    // Y axis label
    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -140)
        .attr("y", 20)
        .attr("text-anchor", "middle")
        .text("Video Views");

}


// CHART 5: Monthly average views. Each supplied channel has its own line.
function drawMonthlyChart(rows, names) {
    const w=700, h=440, left=75, right=25, bottom=285, top=20;
    const svg=createSVG('#monthly-chart',w,h);
    if (!rows.length) return showEmpty(svg,w,h);
    const x=d3.scaleLinear().domain([1,12]).range([left,w-right]);
    const y=d3.scaleLinear().domain([0,d3.max(rows,d=>d3.max(d.values))||1]).nice().range([bottom,top]);
    svg.append('g').attr('transform',`translate(0,${bottom})`).call(d3.axisBottom(x).tickValues(d3.range(1,13)).tickFormat(m=>['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1]));
    svg.append('g').attr('transform',`translate(${left},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(formatShort));
    const color=d3.scaleOrdinal(names,chartColours);
    names.forEach((name,i)=>{
        const line=d3.line().x(d=>x(d.month)).y(d=>y(d.values[i]));
        const path=svg.append('path').datum(rows).attr('d',line).attr('fill','none').attr('stroke',color(name)).attr('stroke-width',2.5);
        path.append('title').text(name);
        const legend=svg.append('text').attr('x',left).attr('y',320+i*22).style('cursor','pointer').style('fill',color(name)).text(name);
        legend.on('click',()=>{const hidden=path.attr('opacity')==='0';path.attr('opacity',hidden?1:0);legend.attr('opacity',hidden?1:.4);});
    });
}

// CHART 6: Quarterly income of the five largest matching channels.
function drawIncomeChart(data) {
    const w=700,h=430,left=85,right=20,bottom=270,top=20;
    const svg=createSVG('#income-chart',w,h);
    if (!data.length) return showEmpty(svg,w,h);
    const topFive=[...data].sort((a,b)=>b.subscribers-a.subscribers).slice(0,5);
    const rows=topFive.map(d=>({channel:d.channel,Q1:d.income[0],Q2:d.income[1],Q3:d.income[2],Q4:d.income[3]}));
    const keys=['Q1','Q2','Q3','Q4'];
    const layers=d3.stack().keys(keys)(rows);
    const x=d3.scaleBand().domain(rows.map(d=>d.channel)).range([left,w-right]).padding(.25);
    const y=d3.scaleLinear().domain([0,d3.max(rows,d=>d3.sum(keys,k=>d[k]))||1]).nice().range([bottom,top]);
    const color=d3.scaleOrdinal(keys,chartColours);
    svg.selectAll('g.layer').data(layers).join('g').attr('class','layer').attr('fill',d=>color(d.key)).each(function(layer){
        d3.select(this).selectAll('rect').data(layer).join('rect').attr('x',d=>x(d.data.channel)).attr('y',d=>y(d[1])).attr('width',x.bandwidth()).attr('height',d=>y(d[0])-y(d[1])).append('title').text(d=>`${d.data.channel}: ${layer.key} ${formatNumber(d[1]-d[0])}`);
    });
    svg.append('g').attr('transform',`translate(${left},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(formatShort));
    svg.append('g').attr('transform',`translate(0,${bottom})`).call(d3.axisBottom(x)).selectAll('text').text(d=>d.length>22?d.slice(0,20)+'…':d).attr('transform','rotate(-30)').style('text-anchor','end');
    keys.forEach((k,i)=>{svg.append('rect').attr('x',left+i*110).attr('y',390).attr('width',15).attr('height',15).attr('fill',color(k));svg.append('text').attr('x',left+22+i*110).attr('y',403).text(k);});
}

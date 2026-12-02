
// Store the original dataset
let allData = [];

// Format large numbers
const formatNumber = d3.format(",.0f");
const formatShort = d3.format(".3s");


let monthlyData = [], monthlyNames = [];
const quarters = ['Income q1','Income q2','Income q3','Income q4'];
const buttons = d3.selectAll('#apply-filters, #reset-filters');
buttons.property('disabled', true);
async function loadCSV(path) {
    return d3.csvParse((await d3.text(path, {cache: 'no-cache'})).trimStart());
}
Promise.all([loadCSV('data/top_100_youtubers.csv'), loadCSV('data/avg_view_every_month.csv')])
.then(([channels, months]) => {
    allData = channels.map(d => ({
        channel: d.ChannelName.trim(), category: d.Category.trim(),
        country: d.Country.trim(), subscribers: Number(d.followers), views: Number(d.Views),
        income: quarters.map(q => Number(d[q]))
    })).filter(d => d.channel && d.category && d.country && [d.subscribers,d.views,...d.income].every(n=>Number.isFinite(n)&&n>=0));
    if (!allData.length) throw new Error('No valid channels found');
    monthlyNames = months.columns.filter(c=>c !== 'Month');
    monthlyData = months.map(d=>({month:Number(d.Month.split('/')[0]), values:monthlyNames.map(n=>Number(d[n]))})).sort((a,b)=>a.month-b.month);
    populateCategories();
    drawMonthlyChart(monthlyData, monthlyNames);
    renderDashboard(allData);
    buttons.property('disabled', false);
}).catch(error => {
    console.error(error);
    d3.select('#data-status').text('Data error: '+error.message);
});

// Populate the category dropdown
function populateCategories() {

    const categories = [
        ...new Set(allData.map(d => d.category))
    ].sort();

    d3.select("#category-filter")
        .selectAll("option.category-option")
        .data(categories)
        .join("option")
        .attr("class", "category-option")
        .attr("value", d => d)
        .text(d => d);

}


// Apply filters
function applyFilters() {

    const search = d3.select("#search-input")
        .property("value")
        .trim()
        .toLowerCase();

    const category = d3.select("#category-filter")
        .property("value");

    const filteredData = allData.filter(d => {

        const matchesSearch = d.channel
            .toLowerCase()
            .includes(search);

        const matchesCategory =
            category === "all" ||
            d.category === category;

        return matchesSearch && matchesCategory;

    });

    renderDashboard(filteredData);

}


// Reset filters
function resetFilters() {

    d3.select("#search-input")
        .property("value", "");

    d3.select("#category-filter")
        .property("value", "all");

    renderDashboard(allData);

}


// Connect buttons to functions
d3.select("#apply-filters")
    .on("click", applyFilters);

d3.select("#reset-filters")
    .on("click", resetFilters);


// Update the entire dashboard
function renderDashboard(data) {

    // Update overview cards
    updateKPIs(data);

    // Update statistics table
    updateTable(data);

    // Update D3 charts
    drawBarChart(data);
    drawDonutChart(data);
    drawCountryChart(data);
    drawScatterChart(data);
    drawIncomeChart(data);

    // Display number of matching channels
    d3.select("#data-status")
        .text(`${data.length} channels displayed. Monthly views always show the five supplied channels.`);

}


// Update KPI cards
function updateKPIs(data) {

    // Total number of channels
    d3.select("#total-channels")
        .text(data.length);


    // Calculate total subscribers
    const totalSubscribers = d3.sum(
        data,
        d => d.subscribers
    );

    d3.select("#total-subscribers")
        .text(formatShort(totalSubscribers));


    // Count channels in each country
    const countries = d3.rollups(
        data,
        v => v.length,
        d => d.country
    );


    // Sort countries by number of channels
    countries.sort((a, b) => b[1] - a[1]);


    // Find the country with the most channels
    const topCountry = countries.length > 0
        ? countries[0][0]
        : "N/A";


    // Country flags
    const flags = {
        "CA": "🇨🇦", "US": "🇺🇸", "IN": "🇮🇳", "GB": "🇬🇧", "BR": "🇧🇷", "JP": "🇯🇵",
        "Canada": "🇨🇦",
        "United States": "🇺🇸",
        "India": "🇮🇳",
        "United Kingdom": "🇬🇧",
        "Brazil": "🇧🇷",
        "Japan": "🇯🇵"
    };


    // Display the top country
    d3.select("#top-country")
        .text(
            (flags[topCountry] || "") +
            " " + topCountry
        );

}


// Update statistics table
function updateTable(data) {

    // Sort channels by subscriber count
    const sortedData = [...data].sort(
        (a, b) => b.subscribers - a.subscribers
    );


    // Create table rows
    const rows = d3.select("#channel-table")
        .selectAll("tr")
        .data(sortedData)
        .join("tr");


    // Create table cells
    rows.selectAll("td")
        .data((d, i) => [

            i + 1,
            d.channel,
            d.country,
            d.category,
            formatNumber(d.subscribers),
            formatNumber(d.views)

        ])
        .join("td")
        .text(d => d);

}

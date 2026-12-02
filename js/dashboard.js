
// Store the original dataset
let allData = [];


const countryNames = {
    US: "United States",
    CA: "Canada",
    IN: "India",
    GB: "United Kingdom",
    BR: "Brazil",
    JP: "Japan",
    KR: "South Korea",
    MX: "Mexico",
    RU: "Russia",
    AU: "Australia",
    DE: "Germany",
    FR: "France",
    ES: "Spain",
    ID: "Indonesia",
    TH: "Thailand",
    PH: "Philippines",
    PK: "Pakistan",
    SA: "Saudi Arabia",
    AR: "Argentina",
    CO: "Colombia",
    VN: "Vietnam",
    TR: "Turkey",
    SE: "Sweden",
    IT: "Italy",
    NL: "Netherlands"
};


const formatNumber = d3.format(",.0f");

const formatShort = value =>
    d3.format(".3s")(value).replace("G", "B");



let monthlyData = [];
let monthlyNames = [];

// Quarterly income
const quarters = [
    "Income q1",
    "Income q2",
    "Income q3",
    "Income q4"
];

// Disable buttons until data is loaded
const buttons = d3.selectAll(
    "#apply-filters, #reset-filters"
);

buttons.property("disabled", true);


// Load CSV files
async function loadCSV(path) {

    const text = await d3.text(path, {
        cache: "no-cache"
    });

    return d3.csvParse(text.trimStart());

}


// Load both datasets
Promise.all([
    loadCSV("data/top_100_youtubers.csv"),
    loadCSV("data/avg_view_every_month.csv")
])

.then(([channels, months]) => {

    // Prepare channel data
    allData = channels.map(d => ({

        channel: d.ChannelName.trim(),

        category: d.Category.trim(),

        country: d.Country.trim(),

        subscribers: Number(d.followers),

        views: Number(d.Views),

        income: quarters.map(q => Number(d[q]))

    })).filter(d =>

        d.channel &&
        d.category &&
        d.country &&

        [
            d.subscribers,
            d.views,
            ...d.income
        ].every(n => Number.isFinite(n) && n >= 0)

    );

    // Check for valid data
    if (!allData.length) {
        throw new Error("No valid channels found");
    }

    // Get monthly channel names
    monthlyNames = months.columns.filter(
        c => c !== "Month"
    );

    // Prepare monthly data
    monthlyData = months.map(d => ({

        month: Number(d.Month.split("/")[0]),

        values: monthlyNames.map(
            name => Number(d[name])
        )

    })).sort((a, b) => a.month - b.month);

    
    populateCategories();

    
    drawMonthlyChart(monthlyData, monthlyNames);

    // Display dashboard
    renderDashboard(allData);


    buttons.property("disabled", false);

})


.catch(error => {

    console.error(error);

    d3.select("#data-status")
        .text("Data error: " + error.message);

});


// Populate category dropdown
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



d3.select("#apply-filters")
    .on("click", applyFilters);

d3.select("#reset-filters")
    .on("click", resetFilters);


// Update the entire dashboard
function renderDashboard(data) {

    
    updateKPIs(data);

    updateTable(data);

  
    drawBarChart(data);

    drawDonutChart(data);

    drawCountryChart(data);

    drawScatterChart(data);

    drawIncomeChart(data);

  
    d3.select("#data-status")
        .text(
            `${data.length} channels displayed. ` +
            "Monthly views always show the five supplied channels."
        );

}



function updateKPIs(data) {

    d3.select("#total-channels")
        .text(data.length);


    const totalSubscribers = d3.sum(
        data,
        d => d.subscribers
    );


    d3.select("#total-subscribers")
        .text(formatShort(totalSubscribers));

    // Count channels in each country
    const countries = d3.rollups(
        data,
        values => values.length,
        d => d.country
    );


    countries.sort((a, b) => b[1] - a[1]);

    // Find country with the most channels
    const topCountry = countries.length > 0
        ? countries[0][0]
        : "N/A";


    const countryName =
        countryNames[topCountry] || topCountry;

    d3.select("#top-country")
        .text(countryName);

}


// Update statistics table
function updateTable(data) {

    const sortedData = [...data].sort(
        (a, b) => b.subscribers - a.subscribers
    );


    const rows = d3.select("#channel-table")
        .selectAll("tr")
        .data(sortedData)
        .join("tr");

   
    rows.selectAll("td")
        .data((d, i) => [

            i + 1,

            d.channel,

            countryNames[d.country] || d.country,

            d.category,

            formatNumber(d.subscribers),

            formatNumber(d.views)

        ])
        .join("td")
        .text(d => d);

}

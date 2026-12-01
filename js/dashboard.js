
// Store the original dataset
let allData = [];

// Format large numbers
const formatNumber = d3.format(",.0f");
const formatShort = d3.format(".3s");

// Load the CSV file
d3.csv("data/youtube.csv", function(d) {

    return {
        channel: d.channel,
        category: d.category,
        country: d.country,
        subscribers: +d.subscribers,
        views: +d.views
    };

}).then(function(data) {

    allData = data;

    populateCategories();
    renderDashboard(allData);

}).catch(function(error) {

    console.error("Error loading CSV:", error);

    d3.select("#data-status")
        .text("Unable to load the CSV data.");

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


// Update dashboard
function renderDashboard(data) {

    updateKPIs(data);
    updateTable(data);

    drawBarChart(data);
    drawDonutChart(data);
    drawCountryChart(data);
    drawScatterChart(data);

    d3.select("#data-status")
        .text(`${data.length} channels displayed`);

}


// Update KPI cards
function updateKPIs(data) {

    // Total number of channels
    d3.select("#total-channels")
        .text(data.length);

    // Total subscribers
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

    countries.sort((a, b) => b[1] - a[1]);

    const topCountry = countries.length > 0
        ? countries[0][0]
        : "N/A";

    const flags = {
        "Canada": "🇨🇦",
        "United States": "🇺🇸",
        "India": "🇮🇳",
        "United Kingdom": "🇬🇧",
        "Brazil": "🇧🇷",
        "Japan": "🇯🇵"
    };

    d3.select("#top-country")
        .text(
            (flags[topCountry] || "") +
            " " + topCountry
        );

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
            d.country,
            d.category,
            formatNumber(d.subscribers),
            formatNumber(d.views)
        ])
        .join("td")
        .text(d => d);

}

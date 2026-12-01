
// Store the original dataset
let allData = [];

// Format large numbers
const formatNumber = d3.format(",.0f");
const formatShort = d3.format(".3s");


// Load the CSV file
d3.csv("data/youtube.csv").then(function(data) {

    // Debugging information
    console.log("CSV columns:", data.columns);
    console.table(data);

    // Required CSV column names
    const requiredColumns = [
        "channel",
        "category",
        "country",
        "subscribers",
        "views"
    ];

    // Check that the CSV columns are correct
    const validColumns = requiredColumns.every(
        column => data.columns.includes(column)
    );

    if (!validColumns) {
        throw new Error(
            "Incorrect CSV column names: " +
            data.columns.join(", ")
        );
    }

    // Convert CSV values into JavaScript objects
    allData = data.map(d => ({

        channel: (d.channel || "").trim(),
        category: (d.category || "").trim(),
        country: (d.country || "").trim(),
        subscribers: Number(d.subscribers),
        views: Number(d.views)

    })).filter(d =>

        d.channel !== "" &&
        d.country !== "" &&
        Number.isFinite(d.subscribers) &&
        Number.isFinite(d.views)

    );

    console.log("Processed data:", allData);

    // Check that valid data exists
    if (allData.length === 0) {
        throw new Error("No valid CSV data found.");
    }

    // Display the dashboard
    populateCategories();
    renderDashboard(allData);

}).catch(function(error) {

    console.error("Dashboard error:", error);

    d3.select("#data-status")
        .text("Data error: " + error.message);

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

    // Display number of matching channels
    d3.select("#data-status")
        .text(`${data.length} channels displayed`);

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

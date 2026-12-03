
// Audio features to display
const features = [
    "danceability",
    "energy",
    "valence",
    "tempo",
    "acousticness",
    "speechiness",
    "instrumentalness",
    "liveness",
    "loudness"
];

const heatWidth = 1000;

const heatMargin = {
    top: 130,
    right: 20,
    bottom: 20,
    left: 150
};

const cellHeight = 25;

const heatContainer = d3.select("#heatmap");

// Create genre search box
heatContainer.append("label")
    .text("Search genres: ");

const genreSearch = heatContainer.append("input")
    .attr("type", "text")
    .attr("placeholder", "e.g. pop")
    .style("padding", "8px")
    .style("margin", "10px")
    .style("background-color", "#292929")
    .style("color", "white")
    .style("border", "1px solid #555555");

// Create sorting dropdown
heatContainer.append("label")
    .text("Sort by: ");

const sortSelect = heatContainer.append("select");

sortSelect.append("option")
    .attr("value", "alphabetical")
    .text("Genre name");

sortSelect.selectAll(".feature-option")
    .data(features)
    .enter()
    .append("option")
    .attr("value", d => d)
    .text(d => d);

// Create diverging color scale
// Red = negative correlation
// Gray = zero correlation
// Green = positive correlation

const heatColor = d3.scaleLinear()
    .domain([-0.5, 0, 0.5])
    .range(["#e53935", "#505050", "#1ed760"])
    .clamp(true);

// Create legend
heatContainer.append("p")
    .text(
        "Red = negative correlation (avoid including this) | " +
        "Gray = near zero (up to you!) | " +
        "Green = positive correlation (try including this)" 
    );

const legendSvg = heatContainer.append("svg")
    .attr("width", 380)
    .attr("height", 50);

// Draw color gradient
legendSvg.selectAll("rect")
    .data(d3.range(101))
    .enter()
    .append("rect")
    .attr("x", d => 30 + d * 3)
    .attr("y", 0)
    .attr("width", 3)
    .attr("height", 15)
    .attr("fill", d => heatColor(-0.5 + d / 100));

// Add numerical legend labels
legendSvg.selectAll("text")
    .data([-0.5, -0.25, 0, 0.25, 0.5])
    .enter()
    .append("text")
    .attr("x", d => 30 + (d + 0.5) * 300)
    .attr("y", 35)
    .attr("fill", "white")
    .attr("text-anchor", "middle")
    .attr("font-size", 12)
    .text(d => {
        if (d === -0.5) return "≤ -0.5";
        if (d === 0.5) return "≥ 0.5";
        return d;
    });

// Explain the color scale
heatContainer.append("p")
    .style("font-size", "13px")
    .text(
        "Hover over a cell to view its exact correlation. " +
        "Colors are capped at ±0.5 to make smaller " +
        "correlations easier to distinguish."
    );

// Create scrollable chart area
const heatScroll = heatContainer.append("div")
    .style("max-height", "650px")
    .style("overflow", "auto");

// Create SVG
const heatSvg = heatScroll.append("svg")
    .attr("width", heatWidth);

// Load correlation data
d3.csv("data/correlations.csv", d3.autoType)
    .then(function(data) {

        // Get all unique genres
        const allGenres = [...new Set(
            data.map(d => d.genre)
        )].sort();

        // Function to draw the heatmap
        function drawHeatmap() {

            // Remove previous heatmap
            heatSvg.selectAll("*").remove();

            // Filter genres using search box
            const search = genreSearch.property("value")
                .toLowerCase();

            let genres = allGenres.filter(d =>
                d.toLowerCase().includes(search)
            );

            // Get selected sorting option
            const selected = sortSelect.property("value");

            // Sort genres by selected audio feature
            if (selected !== "alphabetical") {

                const correlations = new Map(
                    data.filter(d => d.feature === selected)
                        .map(d => [
                            d.genre,
                            Number.isFinite(d.correlation)
                                ? d.correlation
                                : -Infinity
                        ])
                );

                genres.sort((a, b) =>
                    correlations.get(b) -
                    correlations.get(a)
                );
            }

            // Display message if no genres match
            if (genres.length === 0) {

                heatSvg.attr("height", 70);

                heatSvg.append("text")
                    .attr("x", 15)
                    .attr("y", 35)
                    .attr("fill", "white")
                    .text("No matching genres.");

                return;
            }

            // Filter correlation data
            const filteredData = data.filter(d =>
                genres.includes(d.genre)
            );

            // Calculate chart height
            const heatHeight =
                genres.length * cellHeight +
                heatMargin.top +
                heatMargin.bottom;

            heatSvg.attr("height", heatHeight);

            // X scale: audio features
            const x = d3.scaleBand()
                .domain(features)
                .range([
                    heatMargin.left,
                    heatWidth - heatMargin.right
                ])
                .padding(0.05);

            // Y scale: genres
            const y = d3.scaleBand()
                .domain(genres)
                .range([
                    heatMargin.top,
                    heatHeight - heatMargin.bottom
                ])
                .padding(0.05);

            // Draw heatmap cells
            const cells = heatSvg.selectAll("rect")
                .data(filteredData)
                .enter()
                .append("rect")
                .attr("x", d => x(d.feature))
                .attr("y", d => y(d.genre))
                .attr("width", x.bandwidth())
                .attr("height", y.bandwidth())
                .attr("fill", d =>
                    Number.isFinite(d.correlation)
                        ? heatColor(d.correlation)
                        : "#252525"
                )

                // Highlight cell on hover
                .on("mouseover", function() {

                    d3.select(this)
                        .attr("stroke", "white")
                        .attr("stroke-width", 2);

                })

                // Remove highlight
                .on("mouseout", function() {

                    d3.select(this)
                        .attr("stroke", "none");

                });

            // Add hover tooltips
            cells.append("title")
                .text(d =>
                    "Genre: " + d.genre +
                    "\nFeature: " + d.feature +
                    "\nCorrelation: " +
                    (
                        Number.isFinite(d.correlation)
                            ? d.correlation.toFixed(3)
                            : "Unavailable"
                    )
                );

            // Add X axis
            heatSvg.append("g")
                .attr(
                    "transform",
                    `translate(0, ${heatMargin.top})`
                )
                .call(d3.axisTop(x).tickSize(0))
                .selectAll("text")
                .attr("transform", "rotate(-45)")
                .attr("text-anchor", "start")
                .attr("dx", "0.5em")
                .attr("dy", "-0.5em")
                .attr("fill", "white")
                .attr("font-size", "12px");

            // Add Y axis
            heatSvg.append("g")
                .attr(
                    "transform",
                    `translate(${heatMargin.left}, 0)`
                )
                .call(d3.axisLeft(y).tickSize(0))
                .selectAll("text")
                .attr("fill", "white")
                .attr("font-size", "12px");

            // Remove axis boundary lines
            heatSvg.selectAll(".domain").remove();
        }

        // Draw initial heatmap
        drawHeatmap();

        // Update when searching
        genreSearch.on("input", drawHeatmap);

        // Update when sorting
        sortSelect.on("change", drawHeatmap);

    });

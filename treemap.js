
const treeWidth = 1000;
const treeHeight = 500;

// Create SVG
const treeSvg = d3.select("#treemap")
    .append("svg")
    .attr("viewBox", `0 0 ${treeWidth} ${treeHeight}`)
    .attr("width", "100%");

// Load genre statistics
d3.csv("data/genre_stats.csv", d3.autoType).then(function(data) {

    // Remove genres with no highly popular tracks
    data = data.filter(d => d.popular_tracks > 0);

    // Sort genres by number of highly popular tracks
    data.sort((a, b) => b.popular_tracks - a.popular_tracks);

    // Sequential green color scale
    // Light green = lower average popularity
    // Dark green = higher average popularity
    const color = d3.scaleSequential(d3.interpolateGreens)
        .domain([
            d3.min(data, d => d.avg_popularity),
            d3.max(data, d => d.avg_popularity)
        ]);

    // Function to draw the treemap
    function drawTreemap(filteredData) {

        // Remove the previous visualization
        treeSvg.selectAll("*").remove();

        // Create hierarchy
        const root = d3.hierarchy({
            children: filteredData
        })
            .sum(d => d.popular_tracks)
            .sort((a, b) => b.value - a.value);

        // Create treemap layout
        d3.treemap()
            .size([treeWidth, treeHeight])
            .padding(3)
            (root);

        // Create groups for each genre
        const nodes = treeSvg.selectAll("g")
            .data(root.leaves())
            .enter()
            .append("g")
            .attr("transform", d =>
                `translate(${d.x0},${d.y0})`
            );

        // Draw rectangles
        nodes.append("rect")
            .attr("width", d => d.x1 - d.x0)
            .attr("height", d => d.y1 - d.y0)
            .attr("fill", d => color(d.data.avg_popularity))
            .attr("stroke", "#121212")
            .attr("stroke-width", 1)

            // Highlight rectangle on hover
            .on("mouseover", function() {
                d3.select(this)
                    .attr("stroke", "white")
                    .attr("stroke-width", 2);
            })

            // Remove highlight
            .on("mouseout", function() {
                d3.select(this)
                    .attr("stroke", "#121212")
                    .attr("stroke-width", 1);
            });

        // Add labels where there is enough space
        nodes.filter(d =>
            d.x1 - d.x0 > d.data.track_genre.length * 7 + 12 &&
            d.y1 - d.y0 > 25
        )
            .append("text")
            .attr("x", 6)
            .attr("y", 18)
            .attr("font-size", "12px")
            .attr("fill", d => {

                // Choose black or white text
                // based on background luminance
                const c = d3.lab(color(d.data.avg_popularity));

                return c.l > 55 ? "black" : "white";
            })
            .attr("pointer-events", "none")
            .text(d => d.data.track_genre);

        // Add hover tooltips
        nodes.append("title")
            .text(d =>
                "Genre: " + d.data.track_genre +
                "\nTotal Tracks: " + d.data.track_count +
                "\nHighly Popular Tracks: " + d.data.popular_tracks +
                "\nAverage Popularity: " +
                    d.data.avg_popularity.toFixed(2) +
                "\nPercentage Highly Popular: " +
                    d.data.popular_percentage.toFixed(2) + "%"
            );
    }

    // Initially display all eligible genres
    drawTreemap(data);

    // Update treemap when dropdown changes
    d3.select("#genre-filter").on("change", function() {

        const selected = this.value;

        if (selected === "all") {

            drawTreemap(data);

        } else {

            const filteredData = data.slice(0, Number(selected));

            drawTreemap(filteredData);
        }

    });

});

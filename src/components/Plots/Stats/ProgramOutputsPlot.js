/* eslint-disable radix */
import React, { useState, useEffect } from 'react';
import gradstop from 'gradstop';
import styled from 'styled-components';
import Radio from '@material-ui/core/Radio';
import RadioGroup from '@material-ui/core/RadioGroup';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import FormControl from '@material-ui/core/FormControl';
import FormLabel from '@material-ui/core/FormLabel';
import StatsPlot from './StatsPlot';


// format data to send to plotly for yearly dataset stats
const formatSamplesData = (edges) => {
  const rawData = edges.map(({ node }) => node);

  // calculating yearly data
  const yearlyData = {
    x: [],
    y: [],
    mode: 'lines+markers',
  };
  const years = [...new Set(rawData.map((x) => parseInt(x.year_created)))].sort((a, b) => a - b);
  years.forEach((year) => {
    // adding in year data
    yearlyData.x.push(year);
    // summing year data up
    let total = 0;
    rawData.forEach((item) => {
      if (parseInt(item.year_created) === year && item.num_samples !== '-') {
        total += parseInt(item.num_samples);
      }
    });
    yearlyData.y.push(total);
  });

  // calculating cumulative data based on yearly
  const cumulData = {
    x: [],
    y: [],
    mode: 'lines+markers',
  };

  // for each yearlyData value, add the one before it
  cumulData.x = yearlyData.x;
  yearlyData.y.forEach((d, i) => {
    if (i === 0) {
      cumulData.y.push(d);
    } else {
      cumulData.y.push(d + cumulData.y[i - 1]);
    }
  });


  return {
    cumulative: cumulData,
    yearly: yearlyData,
  };
};

// format data to send to plotly for yearly dataset stats
const formatSoftwareData = (edges) => {
  const rawData = edges.map(({ node }) => node);

  // calculating yearly data
  const yearlyData = {
    x: [],
    y: [],
    mode: 'lines+markers',
  };
    const years = [...new Set(
    rawData
      .map((item) => Number.parseInt(item.year, 10))
      .filter(Number.isFinite),
  )].sort((a, b) => a - b);
  years.forEach((year) => {
    // adding in year data
    yearlyData.x.push(year);
    // summing year data up
    let total = 0;
    rawData.forEach((item) => {
      if (parseInt(item.year) === year) {
        total += 1;
      }
    });
    yearlyData.y.push(total);
  });

  // calculating cumulative data based on yearly
  const cumulData = {
    x: [],
    y: [],
    mode: 'lines+markers',
  };

  // for each yearlyData value, add the one before it
  cumulData.x = yearlyData.x;
  yearlyData.y.forEach((d, i) => {
    if (i === 0) {
      cumulData.y.push(d);
    } else {
      cumulData.y.push(d + cumulData.y[i - 1]);
    }
  });


  return {
    cumulative: cumulData,
    yearly: yearlyData,
  };
};

const StyledResearchOutputPlotContainer = styled.div`
  display:flex;
  justify-content: center;
  flex-wrap: nowrap;
  margin-top: 20px;
  gap: 40px;
  width: 100%;
  max-width: 1200px;
  margin: 20px auto 0;
  
  .samples-container {
    display:flex;
    flex: 1;
    min-width: 10;
    flex-direction:column;
    align-items: left;
  }

  .software-container {
    display:flex;
    flex: 1;
    min-width: 10;
    flex-direction:column;
    align-items: left;
  }

  .toggle {
  margin-top: 1px;
  }
`;

/**
 * Dataset plot container (with line chart)
 */
const DatasetPlotContainer = ({ datasetDataprop, softwareDataprop }) => {
  const [sampleModeSelected, setSampleModeSelected] = useState('cumulative');
  const [softwareModeSelected, setSoftwareModeSelected] = useState('cumulative');

  const samplesData = formatSamplesData(datasetDataprop);
  const softwareData = formatSoftwareData(softwareDataprop);

  const handleSampleChange = (event) => {
    setSampleModeSelected(event.target.value);
  };

  const handleSoftwareChange = (event) => {
    setSoftwareModeSelected(event.target.value);
  };

  const samplesLayout = {
    title: 'Number of Samples Generated',
    autosize: true,
    font: {
      size: '1em',
    },
    xaxis: {
      showline: true,
      tickformat: 'd',
      showticklabel: true,
      type: 'category',
      title: {
        text:"Year"
      }
    },
    yaxis: {
      type: 'log',
      // autorange: true,
      dtick: 1,
      range: [0, 5],
       title: {
        text:"# of Samples"
      }
    },
    showlegend: false,
    //width: 500,
    height: 500,
  };

    const softwareLayout = {
    title: 'Number of Software Tools Developed',
    autosize: true,
    font: {
      size: '1em',
    },
    xaxis: {
      showline: true,
      tickformat: 'd',
      showticklabel: true,
      type: 'category',
       title: {
        text:"Year"
      }
    },
    yaxis: {
      // type: 'log',
      //autorange: true,
      dtick: 5,
      range: [0, 50],
       title: {
        text:"# of Software Tools"
      }
    },
    showlegend: false,
    //width: 500,
    height: 500,
  };


  return (
    <>
      <StyledResearchOutputPlotContainer>
        <div className="samples-container">
          <StatsPlot
            data={samplesData[sampleModeSelected]}
            layout={samplesLayout}
            className="samplesPlot"
          />
          <FormControl component="fieldset" className="toggle">
            <FormLabel component="legend">Plot Mode</FormLabel>
            <RadioGroup row aria-label="Mode" name="Mode" value={sampleModeSelected} onChange={handleSampleChange}>
              <FormControlLabel value="cumulative" control={<Radio color="primary" />} label="cumulative" />
              <FormControlLabel value="yearly" control={<Radio color="primary" />} label="yearly" />
            </RadioGroup>
          </FormControl>
        </div>
        <div className="software-container">
          <StatsPlot
            data={softwareData[softwareModeSelected]}
            layout={softwareLayout}
            className="softwarePlot"
          />
          <FormControl component="fieldset" className="toggle">
            <FormLabel component="legend">Plot Mode</FormLabel>
            <RadioGroup row aria-label="Mode" name="Mode" value={softwareModeSelected} onChange={handleSoftwareChange}>
              <FormControlLabel value="cumulative" control={<Radio color="primary" />} label="cumulative" />
              <FormControlLabel value="yearly" control={<Radio color="primary" />} label="yearly" />
            </RadioGroup>
          </FormControl>
          </div>
      </StyledResearchOutputPlotContainer>
    </>
  );
};

export default DatasetPlotContainer;

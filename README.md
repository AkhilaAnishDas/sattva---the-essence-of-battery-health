# 🌿 SATTVA — The Essence of Battery Health

### Understand. Predict. Preserve.

<p align="center">
  <strong>An Intelligent Smartphone Battery Health Estimation & Analytics Platform</strong>
</p>

<p align="center">
  <a href="https://ai.studio/apps/146e29ff-8517-4e5e-8ad9-7c88d61c373b">
    <strong>🚀 Explore SATTVA on Google AI Studio</strong>
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.x-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/Streamlit-Application-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white" alt="Streamlit"/>
  <img src="https://img.shields.io/badge/Machine%20Learning-MLP%20Regressor-254D3B?style=for-the-badge" alt="Machine Learning"/>
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Vite-Development-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Case%20Study-175-C6A66B?style=flat-square" alt="Case Study 175"/>
  <img src="https://img.shields.io/badge/Module-IX-8DAA91?style=flat-square" alt="Module IX"/>
  <img src="https://img.shields.io/badge/Course%20Outcome-CO5-254D3B?style=flat-square" alt="CO5"/>
  <img src="https://img.shields.io/badge/Model-Successfully%20Trained-success?style=flat-square" alt="Model Trained"/>
</p>

---

## 📌 1. About SATTVA

**SATTVA — The Essence of Battery Health** is a Machine Learning-based smartphone battery health estimation project that analyses charging behaviour, battery temperature, device age, and charging cycles to estimate the remaining battery health.

A smartphone battery gradually loses its ability to hold charge as it gets older and experiences repeated charging and discharging. Factors such as temperature, charging frequency, and fast-charging habits can influence this degradation.

However, most smartphone users do not have an easy way to understand how these factors relate to battery health.

SATTVA aims to make battery-health estimation more understandable through Machine Learning, data analysis, and interactive visualisation.

The project uses a **Multi-Layer Perceptron Regressor (MLPRegressor)**, a neural-network-based regression algorithm provided by Scikit-Learn.

It analyses four input parameters and predicts battery health as a percentage.

The project also includes a What-If Charge Cycles Analysis, allowing users to explore how estimated battery health changes as charging cycles increase.

## 🌐 Live Deployment

Sattva is deployed and accessible online. Explore the application using the links below:

| Component | Platform | Live URL |
|---|---|---|
| Frontend | Vercel | https://sattva-frontend-six.vercel.app |
| Backend / ML App | Render | https://sattva-the-essence-of-battery-health.onrender.com |

### 🚀 Access Sattva

- **Live Frontend:** [Sattva – The Essence of Battery Health](https://sattva-frontend-six.vercel.app)
- **Backend / Streamlit ML Application:** [Sattva ML App](https://sattva-the-essence-of-battery-health.onrender.com)

The frontend is hosted on Vercel, while the Streamlit machine learning application is deployed on Render.

### The Idea Behind SATTVA

The name SATTVA represents clarity, balance, and understanding.

The project follows one simple idea:

**Understand the battery. Predict its condition. Preserve its life.**

## 🎯 2. Problem Statement

**Case Study No. 175 — Smartphone Battery Health Estimator with a What-If Charge Cycles Chart**

**Subject:** Machine Learning Fundamentals  
**Module:** IX – Neural Networks & Model Deployment Basics  
**Course Outcome:** CO5

A phone service centre wants to estimate smartphone battery health from battery age and usage patterns so that customers can understand their battery condition and know when a replacement may be worth discussing.

The system must use the following parameters:

1. Charge cycles.
2. Average battery temperature.
3. Phone age in months.
4. Fast-charging share.

A Machine Learning regression model must be trained using these parameters and deployed through an interactive application.

The application must also provide a What-If Charge Cycles Chart that shows how predicted battery health changes across different charging-cycle values.

SATTVA addresses this problem by combining synthetic data generation, preprocessing, neural-network training, model evaluation, prediction, and interactive analysis.

## 💡 3. Project Objectives

The main objectives of SATTVA are:

1. Develop a Machine Learning model to estimate smartphone battery health.
2. Understand the relationship between charging behaviour and battery degradation.
3. Generate a synthetic smartphone battery diagnostic dataset.
4. Perform data cleaning and exploratory data analysis.
5. Apply feature scaling using StandardScaler.
6. Build a neural network using Scikit-Learn's MLPRegressor.
7. Implement early stopping to help prevent unnecessary training.
8. Evaluate the model using regression evaluation metrics.
9. Generate predictions for different smartphone battery profiles.
10. Develop a What-If Charge Cycles Analysis.
11. Save and reload the trained Machine Learning pipeline.
12. Deploy the project through an interactive application.

## ⚙️ 4. How SATTVA Works

SATTVA follows a Machine Learning workflow that transforms battery information into an estimated battery-health value.

<details>
<summary><strong>Step-by-step workflow</strong></summary>

1. **Dataset Generation:** Generate 800 synthetic smartphone diagnostic records.
2. **Data Cleaning:** Check missing values, remove duplicate records, and validate numerical ranges.
3. **Exploratory Data Analysis:** Examine feature distributions and correlations.
4. **Feature Selection:** Select four independent input features.
5. **Train-Test Split:** Divide the dataset into training and testing sets.
6. **Feature Scaling:** Standardise input features using StandardScaler.
7. **Model Training:** Train an MLPRegressor neural network.
8. **Early Stopping:** Monitor validation performance during training.
9. **Model Evaluation:** Calculate MAE, MSE, RMSE, and R².
10. **Prediction:** Estimate battery health for new input values.
11. **What-If Analysis:** Predict battery health across 0–1,000 charge cycles.
12. **Model Persistence:** Save the trained pipeline using Joblib.
13. **Deployment:** Run the application using Streamlit.

</details>

## 🔋 5. Input Features and Target Variable

SATTVA uses four independent variables to estimate one dependent variable.

### Input Features

| Feature | Description | Unit / Range |
|---|---|---|
| `cycles` | Number of accumulated charging cycles | 0–1,000 |
| `temperature` | Average battery temperature | °C |
| `age_months` | Age of the smartphone battery | Months |
| `fast_charge_share` | Proportion of charging sessions involving fast charging | 0–1 |

### Target Variable

`battery_health`

Represents the estimated battery health as a percentage.

For example:

- 100% represents the upper end of the generated battery-health range.
- 85% represents an estimated battery health of 85%.
- 70% represents an estimated battery health of 70%.

These values are model estimates, not direct measurements of physical battery capacity.

### Fast-Charging Conversion

The notebook generates fast-charging information as a percentage and converts it into a fractional value before using it as a model input.

For example:

| Fast-Charging Percentage | Model Input |
|---|---|
| 20% | 0.20 |
| 40% | 0.40 |
| 60% | 0.60 |
| 80% | 0.80 |
| 100% | 1.00 |

This conversion ensures that the training and prediction pipelines use the same input format.

## 📊 6. Dataset Description

The project uses a synthetic dataset containing **800 smartphone diagnostic records**.

The dataset is generated using NumPy with a fixed random seed of `42`, making the data generation reproducible.

### Dataset Features

| Column | Description |
|---|---|
| `cycles` | Accumulated charging cycles |
| `temperature` | Average battery temperature in Celsius |
| `age_months` | Battery age in months |
| `fast_charge_share` | Fast-charging proportion |
| `battery_health` | Generated battery-health percentage |

### Dataset Generation

The notebook generates:

- Battery age between 1 and 60 months.
- Average battery temperature between 20°C and 42°C.
- Fast-charging percentage between 0% and 100%.
- Charging cycles based on phone age and a simulated daily charging rate.
- Random variation to represent differences between generated records.

The target variable is generated using the following relationship:

```python
battery_health = (
    100
    - (0.017 * cycles)
    - (0.16 * age_months)
    - (0.30 * np.maximum(temperature - 25, 0))
    - (4.0 * fast_charge_share)
    + noise
)
```

The generated battery-health values are constrained between 60% and 100%.

This formula is used to construct an educational synthetic dataset. It is not a validated physical model of lithium-ion battery degradation.

### Dataset Cleaning

The notebook performs the following operations:

- Checks missing values.
- Removes duplicate records.
- Removes records with missing required values.
- Validates charge-cycle values.
- Validates temperature values.
- Validates phone age.
- Validates fast-charging proportions.
- Checks the target variable's percentage range.

The cleaned dataset is stored in a Pandas DataFrame.

The notebook also exports the generated data as:

`battery_diagnostics.csv`

## 📈 7. Exploratory Data Analysis

Exploratory Data Analysis (EDA) helps understand the dataset before training the model.

SATTVA uses Pandas, Matplotlib, and Seaborn for statistical analysis and visualisation.

### Visualisations

The notebook explores:

1. Distribution of charge cycles.
2. Distribution of battery temperature.
3. Distribution of phone age.
4. Distribution of battery health.
5. Correlation between diagnostic features.

### Why EDA Matters

EDA helps identify patterns, understand feature distributions, and observe relationships between the input variables and battery health.

The correlation heatmap provides a numerical view of relationships between the dataset columns.

These visualisations help explain the generated dataset and support the Machine Learning workflow.

## 🧠 8. Machine Learning Model

SATTVA uses a **Multi-Layer Perceptron Regressor (MLPRegressor)**.

MLPRegressor is a supervised Machine Learning algorithm based on an Artificial Neural Network.

It learns relationships between input features and a continuous target value.

Since battery health is expressed as a numerical percentage, regression is suitable for this problem.

### Why MLPRegressor?

An MLPRegressor can learn non-linear relationships between multiple input features.

In SATTVA, it learns patterns connecting:

- Charging cycles.
- Temperature.
- Battery age.
- Fast-charging share.

The trained model uses these patterns to estimate battery health for new input combinations.

### Neural Network Architecture

The notebook uses the following architecture:

| Layer | Configuration |
|---|---|
| Input Layer | 4 input features |
| Hidden Layer 1 | 64 neurons |
| Hidden Layer 2 | 32 neurons |
| Output Layer | 1 predicted battery-health value |

### Model Configuration

| Parameter | Value |
|---|---|
| Algorithm | MLPRegressor |
| Hidden Layers | `(64, 32)` |
| Activation Function | ReLU |
| Optimiser | Adam |
| Regularisation (`alpha`) | 0.001 |
| Initial Learning Rate | 0.001 |
| Maximum Iterations | 2,000 |
| Early Stopping | Enabled |
| Validation Fraction | 0.15 |
| No-Improvement Iterations | 30 |
| Random State | 42 |
| Tolerance | 0.0001 |

### Understanding the Model Components

**ReLU Activation Function**

ReLU stands for Rectified Linear Unit.

It introduces non-linearity into the neural network and is used in the hidden layers.

**Adam Optimiser**

Adam is an optimisation algorithm that updates model weights during training to minimise prediction error.

**StandardScaler**

StandardScaler transforms input features so they are represented on comparable scales.

This is particularly useful when input features have different units, such as months, degrees Celsius, and charging cycles.

**Early Stopping**

Early stopping monitors the model's validation performance during training.

Training can stop when the validation score no longer improves for the specified number of iterations.

This helps reduce unnecessary training and can help limit overfitting.

## 🔬 9. Model Training Process

The notebook uses an 80:20 train-test split.

| Dataset | Percentage | Records |
|---|---:|---:|
| Training Set | 80% | 640 |
| Testing Set | 20% | 160 |
| Total | 100% | 800 |

The split uses `random_state=42` for reproducibility.

### Training Pipeline

SATTVA uses Scikit-Learn's Pipeline to combine feature scaling and neural-network training.

Conceptually, the pipeline is:

```python
battery_pipeline = Pipeline([
    ("scaler", StandardScaler()),
    ("mlp", mlp_model)
])
```

This ensures that incoming input features are scaled before being passed to the trained neural network.

The scaler is fitted on the training data as part of the pipeline, helping avoid data leakage from the test set.

### Recorded Training Results

The uploaded notebook recorded the following training information:

| Training Parameter | Recorded Result |
|---|---:|
| Training Iterations | 796 |
| Training Loss | 1.27783 |
| Early Stopping | True |
| Best Validation Score | 0.95028 |

## 🏆 10. Model Evaluation Results

The model is evaluated on the unseen test dataset.

The notebook calculates four regression metrics:

- Mean Absolute Error (MAE).
- Mean Squared Error (MSE).
- Root Mean Squared Error (RMSE).
- R² Score.

### Actual Recorded Results

<details>
<summary><strong>View SATTVA model performance</strong></summary>

| Evaluation Metric | Recorded Value |
|---|---:|
| Test MAE | **1.2649 percentage points** |
| Raw Prediction MAE | 1.2770 percentage points |
| Mean Squared Error | 2.4727 |
| Root Mean Squared Error | 1.5725 |
| R² Score | **0.9505** |

</details>

### Understanding the Results

**1. Mean Absolute Error (MAE)**

MAE measures the average absolute difference between actual and predicted battery-health values.

SATTVA recorded:

`MAE = 1.2649 percentage points`

This means the average absolute prediction error on the test set was approximately 1.26 battery-health percentage points.

**2. Mean Squared Error (MSE)**

MSE calculates the average squared difference between actual and predicted values.

A lower value indicates smaller squared prediction errors.

**3. Root Mean Squared Error (RMSE)**

RMSE is the square root of MSE.

It expresses the prediction error in the same unit as the target variable: battery-health percentage points.

**4. R² Score**

R² measures how much of the variation in the target variable is explained by the model.

SATTVA recorded:

`R² = 0.9505`

This indicates that the model explained approximately 95.05% of the target variation in this particular synthetic test dataset.

These results describe performance on the generated dataset. They do not establish equivalent accuracy on real smartphone batteries.

## 📉 11. Actual vs Predicted Analysis

The notebook compares the actual battery-health values with the model's predictions.

A scatter plot is generated with:

- Actual battery health on the X-axis.
- Predicted battery health on the Y-axis.
- A reference line representing perfect predictions.

Predictions closer to the reference line have smaller errors.

The notebook also generates a comparison table containing:

- Actual health.
- Predicted health.
- Absolute prediction error.

This helps inspect individual model predictions rather than relying only on overall metrics.

## 🔍 12. Residual Analysis

Residuals represent the difference between actual and predicted values.

The notebook calculates:

```python
residuals = y_test.values - y_pred
```

It then visualises the distribution of residual errors.

Residual analysis helps understand the direction and spread of prediction errors.

A residual close to zero indicates that the predicted value is close to the actual value.

## 📉 13. Training Loss Curve

The notebook also visualises the MLPRegressor training loss curve.

The curve shows how the model's training loss changes across training iterations.

It helps observe the model's learning behaviour during training.

Combined with validation performance and early stopping, this provides additional insight into the training process.

## 🔮 14. What-If Charge Cycles Analysis

One of the central requirements of Case Study 175 is the What-If Charge Cycles Chart.

SATTVA implements this by generating predictions for charging-cycle values between 0 and 1,000.

### How It Works

The notebook selects a sample smartphone profile with fixed conditions:

| Parameter | Selected Value |
|---|---:|
| Temperature | 32°C |
| Battery Age | 18 months |
| Fast-Charging Share | 50% |
| Charge Cycles | 0–1,000 |

The charge-cycle values are generated in increments of 10.

For each value, the trained Machine Learning pipeline predicts battery health.

The predictions are then displayed in a line chart.

### Why Is This Useful?

The What-If analysis allows users to explore how the model's estimated battery health changes when charge cycles increase while the other three input features remain constant.

For example, users can compare the model's estimates at:

- 100 charge cycles.
- 300 charge cycles.
- 500 charge cycles.
- 700 charge cycles.
- 1,000 charge cycles.

The predictions come from the trained model rather than a manually drawn chart.

This makes the visualisation an interactive exploration of the model's learned relationship.

## 💾 15. Model Saving and Loading

SATTVA uses Joblib to save the trained Machine Learning components.

The notebook creates a `models` directory and saves:

| File | Purpose |
|---|---|
| `battery_health_pipeline.pkl` | Complete preprocessing and prediction pipeline |
| `battery_model.pkl` | Trained MLP neural network |
| `battery_scaler.pkl` | Fitted StandardScaler |

Saving the complete pipeline makes it possible to reuse the trained model without repeating the entire training process.

The notebook also loads the saved pipeline and tests it using a new smartphone profile.

This demonstrates model persistence and reuse.

## 📱 16. Application and Deployment

SATTVA has multiple development entry points associated with the project.

### A. Google AI Studio Application

The Google AI Studio version provides a web-based application environment.

**Open the application:**

[Launch SATTVA on Google AI Studio](https://ai.studio/apps/146e29ff-8517-4e5e-8ad9-7c88d61c373b)

The exported project can be run locally using Node.js and npm.

### B. Python Streamlit Application

The Python application is launched using Streamlit.

The recorded local development server started successfully at:

`http://localhost:8501`

### C. React/Vite Development Environment

The project also contains a React/Vite development environment.

The recorded development server started successfully at:

`http://localhost:3000`

**Architecture note:** The React/Vite server, Google AI Studio application, and Python Streamlit application are documented as separate development entry points. Their successful startup does not establish that they share a backend or are integrated into one application.

## 🧰 17. Technology Stack

| Technology | Purpose |
|---|---|
| Python | Main Machine Learning programming language |
| NumPy | Numerical operations and synthetic data generation |
| Pandas | Data manipulation and analysis |
| Matplotlib | Data visualisation |
| Seaborn | Statistical visualisation |
| Scikit-Learn | Machine Learning framework |
| MLPRegressor | Neural-network regression |
| StandardScaler | Feature scaling |
| Pipeline | Combined preprocessing and model workflow |
| Joblib | Model saving and loading |
| Jupyter Notebook | Model development and experimentation |
| Streamlit | Python application deployment |
| React | Web interface development |
| TypeScript | Frontend development |
| Vite | Frontend development server |
| Google AI Studio | AI application development environment |
| Gemini API | AI integration when configured in the application |

## 🗂️ 18. Project Structure

The project contains a Jupyter Notebook and separate application development environments.

An illustrative organisation is:

```text
SATTVA/
│
├── Battery_Health_Estimator.ipynb
│
├── SATTVA/
│   ├── app.py
│   ├── requirements.txt
│   ├── venv/
│   │
│   ├── assets/
│   │
│   ├── models/
│   │   ├── battery_health_pipeline.pkl
│   │   ├── battery_model.pkl
│   │   └── battery_scaler.pkl
│   │
│   └── data/
│
├── React-AI-Studio-Application/
│   ├── package.json
│   ├── server.ts
│   ├── vite.config.ts
│   ├── .env.local
│   └── src/
│
└── README.md
```

This is a logical overview, not a guaranteed exact listing of every file in the GitHub repository. Update it to match the actual committed folder structure.

## 🚀 19. Installation and Setup

### Prerequisites

Install the following:

- Python 3.
- Node.js.
- npm.
- Jupyter Notebook or JupyterLab.
- Visual Studio Code (recommended).

### A. Clone the Repository

```bash
git clone https://github.com/AkhilaAnishDas/sattva---the-essence-of-battery-health.git
```

Navigate into the repository:

```bash
cd sattva---the-essence-of-battery-health
```

If the repository folder name differs, use the folder created by Git.

### B. Run the Machine Learning Notebook

Install the required Python libraries:

```bash
python3 -m pip install numpy pandas matplotlib seaborn scikit-learn joblib jupyter
```

Launch Jupyter:

```bash
jupyter notebook
```

Open:

`Battery_Health_Estimator.ipynb`

Run the notebook cells in order to generate the dataset, clean the data, train the model, evaluate its performance, and generate the What-If chart.

### C. Run the Python Streamlit Application

Navigate to the Python application directory:

```bash
cd SATTVA
```

Create a virtual environment:

```bash
python3 -m venv venv
```

Activate it on macOS:

```bash
source venv/bin/activate
```

Upgrade pip:

```bash
python3 -m pip install --upgrade pip
```

Install the project dependencies:

```bash
python3 -m pip install -r requirements.txt
```

Launch the Streamlit application:

```bash
streamlit run app.py
```

Open the local application:

```text
http://localhost:8501
```

To stop the server, press `Control + C`.

To exit the virtual environment:

```bash
deactivate
```

### D. Run the Google AI Studio / React Application

Open the exported application project directory.

Install dependencies:

```bash
npm install
```

Configure your Gemini API key in `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Start the application:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

**Security:** Never commit `.env.local` or expose your actual Gemini API key in a public repository. Add `.env.local` to `.gitignore`. If a key has been exposed, revoke it and create a new one.

## 🛠️ 20. Development Troubleshooting

The following issues were encountered during local development on macOS.

### Issue 1: `tsx: command not found`

The React/Vite development script uses:

```bash
tsx server.ts
```

Initially, the terminal reported:

```text
sh: tsx: command not found
```

This indicated that the required executable was unavailable.

**Solution:**

```bash
npm install --legacy-peer-deps
```

If `tsx` is still missing:

```bash
npm install -D tsx
```

Then restart:

```bash
npm run dev
```

### Issue 2: `npm error ERESOLVE`

The initial npm installation reported a dependency conflict.

The recorded versions were:

| Package | Version |
|---|---|
| Vite | 8.4.3 |
| esbuild | 0.25.12 |

Vite reported a peer-optional esbuild requirement of:

```text
^0.27.0 || ^0.28.0
```

The existing esbuild version did not satisfy that requirement.

**Successful development workaround:**

```bash
npm install --legacy-peer-deps
```

This allowed the dependencies to install in the recorded environment.

For a cleaner dependency configuration, review the package versions and consider:

```bash
npm install -D esbuild@^0.28.0
```

Test the application after changing dependencies and commit the updated lockfile.

### Issue 3: Vite `__dirname` Warning

The terminal displayed a warning that the Vite configuration used `__dirname` with the native configuration loader.

The warning suggested using:

```typescript
import.meta.dirname
```

This was a warning rather than a startup failure. The development server still started successfully.

### Issue 4: Streamlit Command Not Found

Activate the Python virtual environment:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
python3 -m pip install -r requirements.txt
```

Then run:

```bash
python3 -m streamlit run app.py
```

### Issue 5: Port Already in Use

If the default Streamlit port is occupied, try:

```bash
streamlit run app.py --server.port 8502
```

## ✅ 21. Development Verification

The following results were observed in the recorded development sessions.

| Component | Recorded Result |
|---|---|
| Synthetic dataset generation | 800 records generated |
| Data cleaning | Implemented in notebook |
| Feature scaling | StandardScaler |
| Neural-network training | Completed |
| Early stopping | Enabled |
| Model evaluation | Completed |
| Model persistence | Joblib saving and loading implemented |
| What-If analysis | 0–1,000 charge cycles |
| Streamlit server | Started successfully |
| Streamlit local address | `http://localhost:8501` |
| React/Vite server | Started successfully |
| React/Vite local address | `http://localhost:3000` |
| npm audit | 0 vulnerabilities reported in the recorded installation |

The results above describe the notebook and local startup checks. They should not be interpreted as proof that every possible application feature or deployment environment has been tested.

## 🔮 22. Future Scope

SATTVA can be extended with additional features and improvements:

1. Train the model using real-world smartphone battery diagnostic data.
2. Support different smartphone manufacturers and device models.
3. Compare MLPRegressor with Random Forest, Linear Regression, and other regression algorithms.
4. Introduce advanced hyperparameter optimisation.
5. Add explainable Machine Learning to show which inputs influence predictions.
6. Include longer-term battery-health trend analysis.
7. Add user accounts and personalised prediction history.
8. Improve the reporting and analytics experience.
9. Support additional battery diagnostic parameters.
10. Deploy the application to a cloud platform.

## ⚠️ 23. Limitations and Disclaimer

SATTVA is an academic Machine Learning project.

The training dataset is synthetic and was generated using a predefined mathematical relationship with random variation.

Therefore:

- The dataset does not represent actual laboratory battery measurements.
- Model performance on synthetic data may differ from performance on real-world devices.
- Real battery degradation depends on additional factors not represented in this model.
- The model does not directly measure battery capacity.
- Predictions should not replace manufacturer diagnostics or professional servicing.

SATTVA provides educational estimates, not guaranteed battery-health readings.

## 📚 24. Learning Outcomes

This project demonstrates practical understanding of:

- Supervised Machine Learning.
- Regression problems.
- Synthetic dataset generation.
- Data preprocessing.
- Exploratory Data Analysis.
- Feature selection.
- Train-test splitting.
- Standardisation.
- Artificial Neural Networks.
- Multi-Layer Perceptron.
- ReLU activation.
- Adam optimisation.
- Early stopping.
- Model evaluation.
- MAE, MSE, RMSE, and R².
- Residual analysis.
- Model persistence using Joblib.
- Interactive What-If analysis.
- Streamlit deployment.

It connects theoretical Machine Learning concepts with a practical application.

## 🎓 25. Academic Information

| Field | Details |
|---|---|
| Project Title | SATTVA — The Essence of Battery Health |
| Case Study Number | 175 |
| Subject | Machine Learning Fundamentals |
| Module | IX – Neural Networks & Model Deployment Basics |
| Course Outcome | CO5 |
| Project Type | Smartphone Battery Health Estimation |
| Algorithm | MLPRegressor |
| Dataset | 800 Synthetic Smartphone Diagnostic Records |
| Deployment | Streamlit |
| Developed By | Akhila Anish Das |
| Programme | B.Tech Computer Science and Engineering |
| Institution | ITM Skills University |

## 👩‍💻 26. Author

**Akhila Anish Das**

B.Tech Computer Science and Engineering  
ITM Skills University

GitHub: [AkhilaAnishDas](https://github.com/AkhilaAnishDas)

---

<p align="center">
  <strong>🌿 SATTVA</strong>
  <br/>
  <em>Understand. Predict. Preserve.</em>
  <br/><br/>
  Built with Python, Machine Learning, Neural Networks and curiosity.
</p>


import { createSlice } from "@reduxjs/toolkit";
import axios from "../../api/axios";

const applicationSlice = createSlice({
  name: "applications",
  initialState: {
    applications: [],
    loading: false,
    error: null,
    message: null,
  },
  reducers: {
    request(state) {
      state.loading = true;
      state.error = null;
      state.message = null;
    },
    success(state, action) {
      state.loading = false;
      state.applications = action.payload;
    },
    failure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    successMessage(state, action) {
      state.loading = false;
      state.message = action.payload;
    },
    clearErrors(state) {
      state.error = null;
    },
    reset(state) {
      state.error = null;
      state.message = null;
      state.loading = false;
    },
  },
});

export const fetchEmployerApplications = () => async (dispatch) => {
  dispatch(applicationSlice.actions.request());

  try {
    const response = await axios.get("/application/employer");

    dispatch(applicationSlice.actions.success(response.data.applications));
  } catch (error) {
    dispatch(
      applicationSlice.actions.failure(
        error.response?.data?.message || "Something went wrong"
      )
    );
  }
};

export const fetchJobSeekerApplications = () => async (dispatch) => {
  dispatch(applicationSlice.actions.request());

  try {
    const response = await axios.get("/application/jobseeker");

    dispatch(applicationSlice.actions.success(response.data.applications));
  } catch (error) {
    dispatch(
      applicationSlice.actions.failure(
        error.response?.data?.message || "Something went wrong"
      )
    );
  }
};

export const postApplication = (data, jobId) => async (dispatch) => {
  dispatch(applicationSlice.actions.request());

  try {
    const response = await axios.post(
      `/application/${jobId}/apply`,
      data
    );

    dispatch(applicationSlice.actions.successMessage(response.data.message));
  } catch (error) {
    dispatch(
      applicationSlice.actions.failure(
        error.response?.data?.message || "Something went wrong"
      )
    );
  }
};

export const deleteApplication = (id) => async (dispatch) => {
  dispatch(applicationSlice.actions.request());

  try {
    const response = await axios.delete(`/application/${id}`);

    dispatch(applicationSlice.actions.successMessage(response.data.message));
  } catch (error) {
    dispatch(
      applicationSlice.actions.failure(
        error.response?.data?.message || "Something went wrong"
      )
    );
  }
};

export const clearAllApplicationErrors = () => (dispatch) => {
  dispatch(applicationSlice.actions.clearErrors());
};

export const resetApplicationSlice = () => (dispatch) => {
  dispatch(applicationSlice.actions.reset());
};

export default applicationSlice.reducer;

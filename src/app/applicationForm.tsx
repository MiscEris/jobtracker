import { zodResolver } from "@hookform/resolvers/zod";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, Pressable, StyleSheet, Text } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { z } from "zod";
import EntryBox from "./components/EntryBox";

//Instead of initializing every constant individually, use a component to construct it through zod

const ApplicationSchema = z.object({
  company: z.string().min(1, "Required field"),

  jobTitle: z.string().min(1, "Required field"),

  location: z.string().min(
    1,
    "Required field, please enter a real place or 'remote'"
  ),

  dateApplied: z.string()
    .regex(
      /^\d{4}-\d{2}-\d{2}$/,
      "Must be in the format YYYY-MM-DD"
    ),

  appStatus: z.enum([
    "Applied",
    "Interview",
    "Offer",
    "Rejected",
  ]),

  salMin: z
    .string()
    .refine(
      value =>
        Number.isInteger(Number(value)) &&
        Number(value) > 0,
      {
        message: "Must be a whole, positive number",
      }
    ),

  salMax: z
    .string()
    .refine(
      value =>
        Number.isInteger(Number(value)) &&
        Number(value) > 0,
      {
        message: "Must be a whole, positive number",
      }
    ),

  interviewDate: z.string()
    .min(1, "Interview date is required")
    .regex(
      /^\d{4}-\d{2}-\d{2}$/,
      "Must be in the format YYYY-MM-DD")
    .refine((dateString) => {
      const interviewDate = new Date(dateString);
      const today = new Date();

      // Remove time component from today
      today.setHours(0, 0, 0, 0);

      return interviewDate <= today;
    }, {
      message: "Interview date cannot be in the future",
    })
  ,

  offerAmount: z.string(),

  email: z.string()
    .regex(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      "Must be a real email"),

  notes: z.string()
    .max(500, "Must be 500 characters or less"),
})
  .superRefine((data, ctx) => {
    if (
      Number(data.salMax) <=
      Number(data.salMin)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["salMax"],
        message:
          "Maximum salary must be greater than minimum salary",
      });
    }

    if (
      data.appStatus !== "Offer" &&
      data.offerAmount.trim() !== ""
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["offerAmount"],
        message:
          "This field must be blank unless status is Offer",
      });
    }
  });

type ApplicationForm = z.infer<
  typeof ApplicationSchema>;


const onInvalid = (formErrors: any) => {
  Alert.alert(
    "Form Incomplete",
    `Please correct ${Object.keys(formErrors).length} field(s).`
  );
};


//Page Construction
export default function applicationForm() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ApplicationForm>({
    resolver: zodResolver(ApplicationSchema),
    mode: "onSubmit",

    defaultValues: {
      company: "",
      jobTitle: "",
      location: "",
      dateApplied: "",
      appStatus: "Applied",
      salMin: "",
      salMax: "",
      interviewDate: "",
      offerAmount: "",
      email: "",
      notes: "",
    },
  });

  useEffect(() => {
    const loadApplication = async () => {
      if (!id) {
        return;
      }

      const stored =
        await AsyncStorage.getItem("applications");

      if (!stored) {
        return;
      }

      const applications = JSON.parse(stored);

      const application = applications.find(
        (app: any) => app.id === String(id)
      );

      if (application) {
        reset(application);
      }
    };

    loadApplication();
  }, [id]);

  const onSubmit = async (data: ApplicationForm) => {
    try {
      const existing = await AsyncStorage.getItem(
        "applications"
      );

      const applications = existing
        ? JSON.parse(existing)
        : [];

      if (id) {
        // Editing an existing application

        const index = applications.findIndex(
          (app: any) => app.id === id
        );

        if (index !== -1) {
          applications[index] = {
            ...applications[index],
            ...data,
          };
        }
      } else {
        // Creating a new application

        applications.push({
          id: Date.now().toString(),
          ...data,
        });
      }

      await AsyncStorage.setItem(
        "applications",
        JSON.stringify(applications)
      );

      Alert.alert(
        "Success",
        id
          ? "Application updated."
          : "Application saved."
      );

      router.push("/");
    }
    catch (error) {
      Alert.alert(
        "Error",
        "Could not save application."
      );

      console.log(error);
    }
  };

  return (
    <SafeAreaProvider style={styles.formBounds}>
      <KeyboardAwareScrollView >

        <Controller
          control={control}
          name="company"
          render={({ field }) => (
            <EntryBox
              name="Company"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.company?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="jobTitle"
          render={({ field }) => (
            <EntryBox
              name="Job Title"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.jobTitle?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="location"
          render={({ field }) => (
            <EntryBox
              name="Location"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.location?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="dateApplied"
          render={({ field }) => (
            <EntryBox
              name="Date Applied"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.dateApplied?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="appStatus"
          render={({ field }) => (
            <EntryBox
              name="Application Status"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.appStatus?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="salMin"
          render={({ field }) => (
            <EntryBox
              name="Minimum Salary"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.salMin?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="salMax"
          render={({ field }) => (
            <EntryBox
              name="Maximum Salary"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.salMax?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="interviewDate"
          render={({ field }) => (
            <EntryBox
              name="Interview Date"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.interviewDate?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="offerAmount"
          render={({ field }) => (
            <EntryBox
              name="Offer Amount"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.offerAmount?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <EntryBox
              name="Contact Email"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="notes"
          render={({ field }) => (
            <EntryBox
              name="Notes"
              text={field.value}
              setText={field.onChange}
              errorMsg={errors.notes?.message}
            />
          )}
        />

        <Pressable
          style={{ flex: 1 }}
          onPress={() => handleSubmit(
            onSubmit,
            onInvalid
          )()}>
          <Text style={styles.pressableText}>
            Submit Form
          </Text>
        </Pressable>
      </KeyboardAwareScrollView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  formBounds: {
    backgroundColor: "#000000",
    flex: 1,
  },
  pressableText: {
    color: "#fdfcfc",
    backgroundColor: "#0e64e7",
    width: 150,
    height: 80,
    borderRadius: 40,

    fontWeight: "bold",
    fontSize: 20,

    textAlign: "center",
    paddingTop: 25,
    alignSelf: "center",
    margin: 12,
  }
});

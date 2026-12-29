package auth

import (
	"os"

	"github.com/casbin/casbin/v2"
)

var Enforcer *casbin.Enforcer

// InitCasbin initialises the Casbin enforcer from model and policy files.
// Set CASBIN_MODEL and CASBIN_POLICY env vars to override defaults.
func InitCasbin() error {
	modelPath := os.Getenv("CASBIN_MODEL")
	if modelPath == "" {
		modelPath = "auth_model.conf"
	}
	policyPath := os.Getenv("CASBIN_POLICY")
	if policyPath == "" {
		policyPath = "auth_policy.csv"
	}

	var err error
	Enforcer, err = casbin.NewEnforcer(modelPath, policyPath)
	if err != nil {
		return err
	}
	return nil
}

// CheckPermission verifies whether sub is allowed to perform act on obj.
func CheckPermission(sub, obj, act string) (bool, error) {
	return Enforcer.Enforce(sub, obj, act)
}
